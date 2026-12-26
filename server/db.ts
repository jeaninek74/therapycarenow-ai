import { and, eq, inArray, isNotNull, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  auditEvents,
  consents,
  crisisResources,
  employers,
  eapResources,
  freeResources,
  InsertUser,
  providerInsurance,
  providerSpecialties,
  providers,
  stateCompliance,
  userProfiles,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";
import { detailsConfirmedByClinician } from "../shared/providerSource";
import { safeLog } from "./_core/security";
import {
  SERVICE_STATE_CODE,
  SOCAL_CITY_KEYS,
  getCountyForCity,
  getSoCalCounty,
  normalizeCity,
} from "../shared/region";

/** Restricts provider rows to NPI-verified clinicians in Southern California cities (optionally a single county). */
function socalCityCondition(countySlug?: string) {
  const county = getSoCalCounty(countySlug);
  const keys = county ? county.cities.map(normalizeCity) : SOCAL_CITY_KEYS;
  return and(
    inArray(sql`LOWER(TRIM(${providers.city}))`, keys),
    isNotNull(providers.npiNumber),
    eq(providers.verificationStatus, "verified"),
  )!;
}

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      safeLog.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// - Users -

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod", "passwordHash"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
  return result[0];
}

// - User Profiles -

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function upsertUserProfile(
  userId: number,
  data: { stateCode?: string; insuranceCarrier?: string; insurancePlan?: string; employerName?: string }
) {
  const db = await getDb();
  if (!db) return;
  const existing = await getUserProfile(userId);
  if (existing) {
    await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
  } else {
    await db.insert(userProfiles).values({ userId, ...data });
  }
}

// - Consents -

export async function recordConsent(userId: number, consentType: string, granted: boolean) {
  const db = await getDb();
  if (!db) return;
  await db.insert(consents).values({ userId, consentType, granted });
}

// - Audit Events (HIPAA-safe: no raw text) -

export async function logAuditEvent(event: {
  userId?: number;
  eventType: string;
  riskLevel?: "EMERGENCY" | "URGENT" | "ROUTINE";
  triggerSource?: string;
  moderationOutcome?: string;
  stateCode?: string;
  resourceType?: string;
}) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(auditEvents).values({
      userId: event.userId ?? null,
      eventType: event.eventType,
      riskLevel: event.riskLevel ?? null,
      triggerSource: event.triggerSource ?? null,
      moderationOutcome: event.moderationOutcome ?? null,
      stateCode: event.stateCode ?? null,
      resourceType: event.resourceType ?? null,
    });
  } catch (err) {
    safeLog.error("[Audit] Failed to log event:", err);
  }
}

// --- Crisis Resources ---

export async function getCrisisResources(stateCode?: string) {
  const db = await getDb();
  if (!db) return [];

  if (stateCode) {
    return db
      .select()
      .from(crisisResources)
      .where(
        and(
          or(eq(crisisResources.stateCode, stateCode), eq(crisisResources.isNational, true)),
          eq(crisisResources.isActive, true)
        )
      )
      .orderBy(crisisResources.priority);
  }

  return db
    .select()
    .from(crisisResources)
    .where(and(eq(crisisResources.isNational, true), eq(crisisResources.isActive, true)))
    .orderBy(crisisResources.priority);
}

// - Free Resources -

export async function getFreeResources(stateCode?: string) {
  const db = await getDb();
  if (!db) return [];

  if (stateCode) {
    return db
      .select()
      .from(freeResources)
      .where(
        and(
          or(eq(freeResources.stateCode, stateCode), eq(freeResources.isNational, true)),
          eq(freeResources.isActive, true)
        )
      )
      .orderBy(freeResources.category);
  }

  return db
    .select()
    .from(freeResources)
    .where(and(eq(freeResources.isNational, true), eq(freeResources.isActive, true)))
    .orderBy(freeResources.category);
}

// - Provider Search -

export async function searchProviders(params: {
  stateCode?: string;
  county?: string;
  city?: string;
  telehealth?: boolean;
  specialty?: string;
  insurance?: string;
  costTag?: string;
  urgency?: string;
  zipCodes?: string[];
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(providers.isActive, true), socalCityCondition(params.county)];

  if (params.stateCode) {
    // Match providers licensed in the state OR practicing in the state
    conditions.push(
      or(
        eq(providers.licenseState, params.stateCode),
        eq(providers.stateCode, params.stateCode)
      )!
    );
  }
  if (params.city) {
    conditions.push(like(providers.city, `%${params.city}%`));
  }
  if (params.zipCodes?.length) {
    conditions.push(inArray(providers.zipCode, params.zipCodes));
  }
  if (params.telehealth === true) {
    conditions.push(eq(providers.telehealthAvailable, true));
  }
  if (params.costTag) {
    conditions.push(eq(providers.costTag, params.costTag as any));
  }
  // Filter in SQL so the limit applies to matching providers, not to all providers.
  if (params.specialty) {
    conditions.push(
      inArray(
        providers.id,
        db.select({ id: providerSpecialties.providerId }).from(providerSpecialties)
          .where(like(providerSpecialties.specialty, `%${params.specialty}%`)),
      ),
    );
  }
  if (params.insurance) {
    conditions.push(
      inArray(
        providers.id,
        db.select({ id: providerInsurance.providerId }).from(providerInsurance)
          .where(like(providerInsurance.insuranceName, `%${params.insurance}%`)),
      ),
    );
  }

  const baseProviders = await db
    .select()
    .from(providers)
    .where(and(...conditions))
    .limit(params.limit ?? 100)
    .offset(params.offset ?? 0);

  if (baseProviders.length === 0) return [];

  const providerIds = baseProviders.map((p) => p.id);

  // Filter by specialty
  let specialtyProviderIds: number[] | null = null;
  if (params.specialty) {
    const specs = await db
      .select()
      .from(providerSpecialties)
      .where(
        and(
          inArray(providerSpecialties.providerId, providerIds),
          like(providerSpecialties.specialty, `%${params.specialty}%`)
        )
      );
    specialtyProviderIds = specs.map((s) => s.providerId);
  }

  // Filter by insurance
  let insuranceProviderIds: number[] | null = null;
  if (params.insurance) {
    const ins = await db
      .select()
      .from(providerInsurance)
      .where(
        and(
          inArray(providerInsurance.providerId, providerIds),
          like(providerInsurance.insuranceName, `%${params.insurance}%`)
        )
      );
    insuranceProviderIds = ins.map((i) => i.providerId);
  }

  // Fetch all specialties and insurance for result providers
  const allSpecialties = await db
    .select()
    .from(providerSpecialties)
    .where(inArray(providerSpecialties.providerId, providerIds));

  const allInsurance = await db
    .select()
    .from(providerInsurance)
    .where(inArray(providerInsurance.providerId, providerIds));

  const groupBy = <T extends { providerId: number }>(rows: T[], pick: (r: T) => string) => {
    const m = new Map<number, string[]>();
    for (const r of rows) {
      const list = m.get(r.providerId);
      if (list) list.push(pick(r));
      else m.set(r.providerId, [pick(r)]);
    }
    return m;
  };
  const specsById = groupBy(allSpecialties, (s) => s.specialty);
  const insById = groupBy(allInsurance, (i) => i.insuranceName);
  const specialtyIdSet = specialtyProviderIds ? new Set(specialtyProviderIds) : null;
  const insuranceIdSet = insuranceProviderIds ? new Set(insuranceProviderIds) : null;

  // Build result with match scoring
  const results = baseProviders
    .filter((p) => {
      if (specialtyIdSet && !specialtyIdSet.has(p.id)) return false;
      if (insuranceIdSet && !insuranceIdSet.has(p.id)) return false;
      return true;
    })
    .map((p) => {
      const specs = specsById.get(p.id) ?? [];
      const ins = insById.get(p.id) ?? [];

      let score = 0;
      const reasons: string[] = [];

      if (p.urgencyAvailability === "within_24h" || p.urgencyAvailability === "within_72h") {
        score += 30;
        reasons.push("Available soon");
      }
      if (params.insurance && ins.some((i) => i.toLowerCase().includes(params.insurance!.toLowerCase()))) {
        score += 25;
        reasons.push("Accepts your insurance");
      }
      if (params.telehealth && p.telehealthAvailable) {
        score += 20;
        reasons.push("Telehealth available");
      }
      if (p.acceptsNewPatients) {
        score += 10;
        reasons.push("Accepting new patients");
      }
      if (params.specialty && specs.some((s) => s.toLowerCase().includes(params.specialty!.toLowerCase()))) {
        score += 15;
        reasons.push(`Specializes in ${params.specialty}`);
      }

      return {
        ...p,
        specialties: specs,
        insuranceAccepted: ins,
        detailsConfirmed: detailsConfirmedByClinician(p.verificationNotes),
        matchScore: score,
        matchReasons: reasons,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  return results;
}

export async function getProviderById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(providers).where(eq(providers.id, id)).limit(1);
  if (!result[0]) return null;

  const specs = await db
    .select()
    .from(providerSpecialties)
    .where(eq(providerSpecialties.providerId, id));

  const ins = await db
    .select()
    .from(providerInsurance)
    .where(eq(providerInsurance.providerId, id));

  return {
    ...result[0],
    specialties: specs.map((s) => s.specialty),
    insuranceAccepted: ins.map((i) => i.insuranceName),
    detailsConfirmed: detailsConfirmedByClinician(result[0].verificationNotes),
  };
}

// - EAP / Employers -

export async function lookupEAP(employerName: string) {
  const db = await getDb();
  if (!db) return null;

  const normalized = employerName.toLowerCase().trim();
  const result = await db
    .select()
    .from(employers)
    .where(and(like(employers.nameNormalized, `%${normalized}%`), eq(employers.isActive, true)))
    .limit(1);

  if (!result[0]) return null;

  const resources = await db
    .select()
    .from(eapResources)
    .where(eq(eapResources.employerId, result[0].id));

  return { employer: result[0], resources };
}

// - State Compliance -

export async function getStateCompliance(stateCode: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(stateCompliance)
    .where(eq(stateCompliance.stateCode, stateCode.toUpperCase()))
    .limit(1);
  return result[0] ?? null;
}

export async function getAllStateCompliance() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(stateCompliance).orderBy(stateCompliance.stateName);
}

// - Admin Analytics -

export async function getAuditEventStats() {
  const db = await getDb();
  if (!db) return { total: 0, byType: [], byRiskLevel: [], recentEvents: [] };

  // Total events
  const totalResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(auditEvents);
  const total = Number(totalResult[0]?.count ?? 0);

  // By event type
  const byType = await db
    .select({
      eventType: auditEvents.eventType,
      count: sql<number>`count(*)`,
    })
    .from(auditEvents)
    .groupBy(auditEvents.eventType)
    .orderBy(sql`count(*) desc`);

  // By risk level (triage events only)
  const byRiskLevel = await db
    .select({
      riskLevel: auditEvents.riskLevel,
      count: sql<number>`count(*)`,
    })
    .from(auditEvents)
    .where(sql`${auditEvents.riskLevel} IS NOT NULL`)
    .groupBy(auditEvents.riskLevel)
    .orderBy(sql`count(*) desc`);

  // Recent 20 events
  const recentEvents = await db
    .select()
    .from(auditEvents)
    .orderBy(sql`${auditEvents.createdAt} desc`)
    .limit(20);

  return {
    total,
    byType: byType.map((r) => ({ eventType: r.eventType, count: Number(r.count) })),
    byRiskLevel: byRiskLevel.map((r) => ({ riskLevel: r.riskLevel, count: Number(r.count) })),
    recentEvents,
  };
}



export async function getProviderStats() {
  const db = await getDb();
  if (!db) return { total: 0, byState: [], byLicenseType: [] };

  const totalResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(providers)
    .where(eq(providers.isActive, true));
  const total = Number(totalResult[0]?.count ?? 0);

  const byState = await db
    .select({
      stateCode: providers.stateCode,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(eq(providers.isActive, true))
    .groupBy(providers.stateCode)
    .orderBy(sql`count(*) desc`)
    .limit(15);

  const byLicenseType = await db
    .select({
      licenseType: providers.licenseType,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(eq(providers.isActive, true))
    .groupBy(providers.licenseType)
    .orderBy(sql`count(*) desc`);

  return {
    total,
    byState: byState.map((r) => ({ stateCode: r.stateCode ?? "N/A", count: Number(r.count) })),
    byLicenseType: byLicenseType.map((r) => ({ licenseType: r.licenseType ?? "Unknown", count: Number(r.count) })),
  };
}

export async function getProviderCountByState() {
  const db = await getDb();
  if (!db) return [];

  // Count by licenseState (primary) and also stateCode
  const byLicenseState = await db
    .select({
      stateCode: providers.licenseState,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(and(eq(providers.isActive, true), eq(providers.licenseState, SERVICE_STATE_CODE), socalCityCondition()))
    .groupBy(providers.licenseState);

  // Merge counts: use licenseState as canonical state
  const stateMap = new Map<string, number>();
  for (const row of byLicenseState) {
    if (row.stateCode) {
      stateMap.set(row.stateCode, (stateMap.get(row.stateCode) ?? 0) + Number(row.count));
    }
  }

  return Array.from(stateMap.entries())
    .map(([stateCode, count]) => ({ stateCode, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getCitiesByState(stateCode: string) {
  const db = await getDb();
  if (!db) return [];

  const cities = await db
    .select({
      city: providers.city,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(and(eq(providers.isActive, true), eq(providers.licenseState, stateCode), socalCityCondition()))
    .groupBy(providers.city)
    .orderBy(sql`count(*) desc`)
    .limit(50);

  return cities
    .filter((r) => r.city)
    .map((r) => ({ city: r.city!, count: Number(r.count) }));
}

export async function bulkImportProviders(providerList: Array<{
  name: string;
  licenseState: string;
  licenseType: string;
  telehealth: boolean;
  inPerson: boolean;
  city: string;
  stateCode: string;
  phone?: string;
  website?: string;
  bio?: string;
  costTag: "free" | "sliding_scale" | "insurance" | "self_pay";
  urgency: "within_24h" | "within_72h" | "this_week" | "flexible";
  specialties: string[];
  insurance: string[];
}>) {
  const db = await getDb();
  if (!db) return { imported: 0, errors: 0 };

  let imported = 0;
  let errors = 0;

  for (const p of providerList) {
    try {
      const [result] = await db.insert(providers).values({
        name: p.name,
        licenseState: p.licenseState,
        licenseType: p.licenseType,
        telehealthAvailable: p.telehealth,
        inPersonAvailable: p.inPerson,
        city: p.city,
        stateCode: p.stateCode,
        phone: p.phone ?? null,
        website: p.website ?? null,
        bio: p.bio ?? null,
        costTag: p.costTag,
        urgencyAvailability: p.urgency,
        acceptsNewPatients: true,
      }).onDuplicateKeyUpdate({ set: { isActive: true } });

      const providerId = (result as any).insertId;
      if (providerId) {
        for (const specialty of p.specialties) {
          await db.insert(providerSpecialties).values({ providerId, specialty })
            .onDuplicateKeyUpdate({ set: { specialty } });
        }
        for (const ins of p.insurance) {
          await db.insert(providerInsurance).values({ providerId, insuranceName: ins })
            .onDuplicateKeyUpdate({ set: { insuranceName: ins } });
        }
      }
      imported++;
    } catch (err) {
      safeLog.error(`[BulkImport] Failed to import provider ${p.name}:`, err);
      errors++;
    }
  }

  return { imported, errors };
}

// -- Provider Category Helpers --
export const PSYCHIATRIST_TYPES = ['MD','DO','PMHNP','APRN','NP','RN-BC'];
export const PSYCHOLOGIST_TYPES = ['PhD','PsyD'];

export function getProviderCategory(licenseType: string): 'Psychiatrist' | 'Psychologist' | 'Therapist' {
  if (PSYCHIATRIST_TYPES.includes(licenseType)) return 'Psychiatrist';
  if (PSYCHOLOGIST_TYPES.includes(licenseType)) return 'Psychologist';
  return 'Therapist';
}

export async function getProviderCategoryCounts() {
  const db = await getDb();
  if (!db) return { therapists: 0, psychiatrists: 0, psychologists: 0, total: 0 };
  const raw = await db
    .select({
      licenseType: providers.licenseType,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(and(eq(providers.isActive, true), eq(providers.licenseState, SERVICE_STATE_CODE), socalCityCondition()))
    .groupBy(providers.licenseType);
  let therapists = 0, psychiatrists = 0, psychologists = 0;
  for (const row of raw) {
    const cat = getProviderCategory(row.licenseType ?? '');
    const n = Number(row.count);
    if (cat === 'Psychiatrist') psychiatrists += n;
    else if (cat === 'Psychologist') psychologists += n;
    else therapists += n;
  }
  return { therapists, psychiatrists, psychologists, total: therapists + psychiatrists + psychologists };
}

export async function getProviderCountByStateAndCategory() {
  const db = await getDb();
  if (!db) return [];
  const raw = await db
    .select({
      stateCode: providers.licenseState,
      licenseType: providers.licenseType,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(and(eq(providers.isActive, true), eq(providers.licenseState, SERVICE_STATE_CODE), socalCityCondition()))
    .groupBy(providers.licenseState, providers.licenseType);
  // Aggregate per state
  const stateMap = new Map<string, { therapists: number; psychiatrists: number; psychologists: number; total: number }>();
  for (const row of raw) {
    const sc = row.stateCode ?? '';
    if (!sc) continue;
    if (!stateMap.has(sc)) stateMap.set(sc, { therapists: 0, psychiatrists: 0, psychologists: 0, total: 0 });
    const entry = stateMap.get(sc)!;
    const cat = getProviderCategory(row.licenseType ?? '');
    const n = Number(row.count);
    entry.total += n;
    if (cat === 'Psychiatrist') entry.psychiatrists += n;
    else if (cat === 'Psychologist') entry.psychologists += n;
    else entry.therapists += n;
  }
  return Array.from(stateMap.entries())
    .map(([stateCode, counts]) => ({ stateCode, ...counts }))
    .sort((a, b) => a.stateCode.localeCompare(b.stateCode));
}

export async function getCitiesByStateAndCategory(stateCode: string) {
  const db = await getDb();
  if (!db) return [];
  const raw = await db
    .select({
      city: providers.city,
      licenseType: providers.licenseType,
      count: sql<number>`count(*)`,
    })
    .from(providers)
    .where(and(eq(providers.isActive, true), eq(providers.licenseState, stateCode), socalCityCondition()))
    .groupBy(providers.city, providers.licenseType)
    .orderBy(sql`count(*) desc`);
  // Aggregate per city
  const cityMap = new Map<string, { therapists: number; psychiatrists: number; psychologists: number; total: number }>();
  for (const row of raw) {
    const c = row.city ?? '';
    if (!c) continue;
    if (!cityMap.has(c)) cityMap.set(c, { therapists: 0, psychiatrists: 0, psychologists: 0, total: 0 });
    const entry = cityMap.get(c)!;
    const cat = getProviderCategory(row.licenseType ?? '');
    const n = Number(row.count);
    entry.total += n;
    if (cat === 'Psychiatrist') entry.psychiatrists += n;
    else if (cat === 'Psychologist') entry.psychologists += n;
    else entry.therapists += n;
  }
  return Array.from(cityMap.entries())
    .map(([city, counts]) => ({ city, county: getCountyForCity(city)?.slug ?? null, ...counts }))
    .sort((a, b) => b.total - a.total);
}

// --- City-Level Provider Pages ---

export async function getProvidersByStateAndCity(params: {
  stateCode: string;
  city: string;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { providers: [], total: 0, cityDisplay: params.city };
  const { stateCode, city, category, limit = 24, offset = 0 } = params;

  // Normalize city slug back to display name: "new-york" -> "New York"
  const cityDisplay = city
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const conditions: ReturnType<typeof eq>[] = [
    eq(providers.isActive, true),
    eq(providers.licenseState, stateCode.toUpperCase()),
    sql`LOWER(${providers.city}) = LOWER(${cityDisplay})` as any,
  ];

  if (category) {
    const licenseMap: Record<string, string[]> = {
      Therapist: ["LCSW", "LPC", "LMFT", "LMHC", "LCPC", "LAC", "LPCC", "MFT", "LICSW", "LSW", "LADC", "CADC", "LMHP", "LCP"],
      Psychiatrist: ["MD", "DO", "PMHNP", "APRN", "NP", "PA"],
      Psychologist: ["PhD", "PsyD"],
    };
    const types = licenseMap[category];
    if (types && types.length > 0) {
      conditions.push(inArray(providers.licenseType, types) as any);
    }
  }

  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(providers)
      .where(and(...conditions))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(providers)
      .where(and(...conditions)),
  ]);

  return {
    providers: rows,
    total: Number(countRows[0]?.count ?? 0),
    cityDisplay,
  };
}

export async function getCityStats(stateCode: string, city: string) {
  const db = await getDb();
  if (!db) return { therapists: 0, psychiatrists: 0, psychologists: 0, total: 0, cityDisplay: city };

  const cityDisplay = city
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const rows = await db
    .select({ licenseType: providers.licenseType, count: sql<number>`count(*)` })
    .from(providers)
    .where(
      and(
        eq(providers.isActive, true),
        eq(providers.licenseState, stateCode.toUpperCase()),
        sql`LOWER(${providers.city}) = LOWER(${cityDisplay})` as any
      )
    )
    .groupBy(providers.licenseType);

  let therapists = 0, psychiatrists = 0, psychologists = 0;
  for (const row of rows) {
    const cat = getProviderCategory(row.licenseType ?? "");
    const n = Number(row.count);
    if (cat === "Therapist") therapists += n;
    else if (cat === "Psychiatrist") psychiatrists += n;
    else if (cat === "Psychologist") psychologists += n;
  }
  return { therapists, psychiatrists, psychologists, total: therapists + psychiatrists + psychologists, cityDisplay };
}

let insuranceNetworkCache: { at: number; rows: { name: string; therapists: number; psychiatrists: number; psychologists: number }[] } | null = null;

/** Insurance plans that public directories have matched to at least one active clinician, with counts per category. */
export async function getInsuranceNetworkCounts() {
  if (insuranceNetworkCache && Date.now() - insuranceNetworkCache.at < 10 * 60 * 1000) return insuranceNetworkCache.rows;
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ name: providerInsurance.insuranceName, licenseType: providers.licenseType, count: sql<number>`count(distinct ${providers.id})` })
    .from(providerInsurance)
    .innerJoin(providers, eq(providers.id, providerInsurance.providerId))
    .where(eq(providers.isActive, true))
    .groupBy(providerInsurance.insuranceName, providers.licenseType);
  const byName = new Map<string, { name: string; therapists: number; psychiatrists: number; psychologists: number }>();
  for (const row of rows) {
    const entry = byName.get(row.name) ?? { name: row.name, therapists: 0, psychiatrists: 0, psychologists: 0 };
    const cat = getProviderCategory(row.licenseType ?? "");
    const n = Number(row.count);
    if (cat === "Psychiatrist") entry.psychiatrists += n;
    else if (cat === "Psychologist") entry.psychologists += n;
    else entry.therapists += n;
    byName.set(row.name, entry);
  }
  const result = Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
  insuranceNetworkCache = { at: Date.now(), rows: result };
  return result;
}
