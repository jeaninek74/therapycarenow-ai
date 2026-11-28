import { Link } from "wouter";
import { SOCAL_COUNTIES } from "@shared/region";
import { Heart, Phone, Search, Briefcase, BookOpen, Shield, Check, Brain, UserCheck, FlaskConical, ArrowRight, Stethoscope, Play, Star, Quote, Users, Flag, Building2 } from "lucide-react";
import { useEffect, useState } from "react";
import NavBar, { RESOURCE_LINKS } from "@/components/NavBar";

export default function Home() {
  useEffect(() => {
    if (window.location.hash === "#demo-video") {
      document.getElementById("demo-video")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);
  return (
    <div className="min-h-screen bg-background">
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-secondary/20 pointer-events-none" />
        <div className="container relative pt-20 md:pt-28 pb-12 grid lg:grid-cols-[minmax(0,1fr)_34rem] items-start gap-12">
          <div>
            <div className="inline-flex items-center gap-2 bg-secondary/60 text-secondary-foreground text-sm font-medium px-4 py-2 rounded-full mb-6">
              <Shield className="w-4 h-4" />
              Nothing stored · Southern California · Free to use
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight mb-6">
              Find the right mental health support,{" "}
              <span className="text-primary">right now.</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              TherapyCareNow is a free guide that helps people in Southern California find mental health care. Looking for help is hard, especially when you're struggling. We bring licensed providers, crisis lines, and low-cost options for all eight counties, from Los Angeles and Orange County to San Diego, the Inland Empire, and the Central Coast, into one place so you can get to the right support faster.
            </p>
            <ul className="grid sm:grid-cols-2 gap-3 mb-6 text-sm text-foreground">
              {[
                { icon: Search, text: "Find therapists, psychiatrists, and psychologists by county, city, specialty, and insurance" },
                { icon: Phone, text: "Reach 988 and your county's 24/7 crisis line right away" },
                { icon: BookOpen, text: "Discover free and sliding-scale clinics and community programs" },
                { icon: Briefcase, text: "Use your insurance and Employee Assistance Program benefits to lower costs" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2">
                  <Icon className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mb-6">
              We're a navigation tool, not a clinic. We don't provide therapy or diagnosis. We connect you with the people and programs who do.
            </p>
            <p className="flex items-start gap-2 text-sm text-foreground mb-6">
              <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <span>
                Every clinician we list is verified through the{" "}
                <a href="https://npiregistry.cms.hhs.gov/" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                  federal NPI Registry
                </a>{" "}
                (run by CMS). We confirm each clinician has an active National Provider Identifier and a California practice location.
              </span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="tel:988"
                className="flex items-center justify-center gap-2 bg-destructive text-destructive-foreground font-semibold rounded-xl px-8 py-4 text-lg shadow-md hover:opacity-90 active:scale-95 transition-all"
              >
                <Phone className="w-5 h-5" />
                Get Help Now (988)
              </a>
              <Link
                href="/find-therapist"
                className="flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold rounded-xl px-8 py-4 text-lg shadow-sm hover:opacity-90 active:scale-95 transition-all"
              >
                <Search className="w-5 h-5" />
                Find a Provider
              </Link>
            </div>
            <div className="bg-destructive/8 border border-destructive/20 rounded-2xl p-5 mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <p className="font-semibold text-foreground mb-1">In immediate danger?</p>
                <p className="text-sm text-muted-foreground">
                  For mental health crisis support, call or text 988 — free, confidential, 24/7.
                </p>
              </div>
              <a
                href="tel:988"
                className="bg-card border-2 border-destructive text-destructive font-bold rounded-xl px-5 py-2.5 text-sm text-center hover:bg-destructive/5 transition-all"
              >
                Call 988
              </a>
            </div>
          </div>
          <aside className="w-full flex flex-col gap-6">
            <div id="demo-video" className="scroll-mt-20">
              <h2 className="text-xl font-bold text-foreground mb-2">Watch a quick demo</h2>
              <p className="text-sm text-muted-foreground mb-4">
                A walkthrough of searching Southern California providers by insurance and ZIP code, group therapy, veterans, Medi-Cal and hospital programs, Employee Assistance Programs, and free and low-cost help.
              </p>
              <div className="rounded-2xl overflow-hidden shadow-xl border border-border">
                <video
                  src="/demo.mp4"
                  poster="/demo-poster.jpg"
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto block"
                  aria-label="TherapyCareNow demo"
                />
              </div>
            </div>
            <div className="bg-card/80 border border-border rounded-2xl p-5">
              <h2 className="font-semibold text-foreground mb-3">More ways to find help</h2>
              <div className="grid sm:grid-cols-2 gap-2">
                {RESOURCE_LINKS.map(({ href, label, icon: Icon, tint }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-3 rounded-xl border border-border p-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    <span className={`w-8 h-8 rounded-lg ${tint} flex items-center justify-center flex-shrink-0`}><Icon className="w-4 h-4" /></span>
                    <span className="text-sm font-medium text-foreground leading-snug">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
        <div className="container relative pb-16">
        <div className="bg-card/80 border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-3">Therapist, psychiatrist, or psychologist?</h2>
          <dl className="grid md:grid-cols-3 gap-6 text-sm">
            {[
              {
                term: "Therapist (LMFT, LCSW, LPCC)",
                def: "A master's-level licensed counselor who provides talk therapy for stress, anxiety, depression, relationships, and grief. Therapists can't prescribe medication. They're usually the best place to start.",
              },
              {
                term: "Psychiatrist (MD, DO) or psychiatric nurse practitioner (PMHNP)",
                def: "A medical provider who diagnoses mental health conditions and prescribes and manages medication. Visits are often shorter and focus on medication. See one if you may need medication or have symptoms such as bipolar disorder, psychosis, or severe depression.",
              },
              {
                term: "Psychologist (PhD, PsyD)",
                def: "A doctoral-level clinician who provides therapy and psychological testing, such as for ADHD, learning differences, or a complex diagnosis. Psychologists in California can't prescribe medication.",
              },
            ].map(({ term, def }) => (
              <div key={term}>
                <dt className="font-medium text-foreground">{term}</dt>
                <dd className="text-muted-foreground">{def}</dd>
              </div>
            ))}
          </dl>
        </div>
        </div>
      </section>

      {/* ── Three Provider Category Cards ─────────────────────────────────── */}
      <section className="container py-16">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Browse by Provider Type
          </h2>
          <p className="text-muted-foreground text-lg">
            We list verified mental health providers across all eight Southern California counties.
            Each type of provider offers different services — choose the right fit for your needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Therapists */}
          <ProviderCategoryCard
            href="/find-therapist?category=Therapist"
            icon={<UserCheck className="w-8 h-8 text-[oklch(0.55_0.18_200)]" />}
            iconBg="bg-[oklch(0.55_0.18_200)]/10"
            accentColor="border-[oklch(0.55_0.18_200)]/30 hover:border-[oklch(0.55_0.18_200)]/60"
            badgeColor="bg-[oklch(0.55_0.18_200)]/10 text-[oklch(0.45_0.18_200)]"
            category="Therapists"
            licenses={["LCSW", "LPC", "LMFT", "LMHC", "LCPC", "MSW", "and more"]}
            description="Licensed counselors and therapists who provide talk therapy, behavioral therapy, and emotional support for a wide range of mental health concerns."
            services={[
              "Individual & couples therapy",
              "Cognitive Behavioral, Dialectical Behavior, and EMDR (Eye Movement Desensitization and Reprocessing) therapy",
              "Anxiety, depression, trauma",
              "Grief, life transitions, stress",
            ]}
            note="Therapists cannot prescribe medication. They focus on psychotherapy and behavioral interventions."
          />

          {/* Psychiatrists */}
          <ProviderCategoryCard
            href="/find-therapist?category=Psychiatrist"
            icon={<Stethoscope className="w-8 h-8 text-[oklch(0.55_0.18_30)]" />}
            iconBg="bg-[oklch(0.55_0.18_30)]/10"
            accentColor="border-[oklch(0.55_0.18_30)]/30 hover:border-[oklch(0.55_0.18_30)]/60"
            badgeColor="bg-[oklch(0.55_0.18_30)]/10 text-[oklch(0.45_0.18_30)]"
            category="Psychiatrists"
            licenses={["MD", "DO", "PMHNP", "APRN", "NP"]}
            description="Medical doctors and advanced practice nurses who specialize in diagnosing and treating mental health conditions, including prescribing medication."
            services={[
              "Psychiatric evaluation & diagnosis",
              "Medication management",
              "Bipolar, schizophrenia, ADHD",
              "Dual diagnosis & complex cases",
            ]}
            note="Psychiatrists (MD/DO) and psychiatric nurse practitioners (PMHNP/APRN/NP) can prescribe psychiatric medications."
            featured
          />

          {/* Psychologists */}
          <ProviderCategoryCard
            href="/find-therapist?category=Psychologist"
            icon={<Brain className="w-8 h-8 text-[oklch(0.55_0.18_280)]" />}
            iconBg="bg-[oklch(0.55_0.18_280)]/10"
            accentColor="border-[oklch(0.55_0.18_280)]/30 hover:border-[oklch(0.55_0.18_280)]/60"
            badgeColor="bg-[oklch(0.55_0.18_280)]/10 text-[oklch(0.45_0.18_280)]"
            category="Psychologists"
            licenses={["PhD", "PsyD"]}
            description="Doctoral-level clinicians who specialize in psychological assessment, testing, and evidence-based psychotherapy for complex mental health conditions."
            services={[
              "Psychological testing & assessment",
              "Neuropsychological evaluation",
              "Trauma-focused therapy",
              "Research-based interventions",
            ]}
            note="Psychologists hold doctoral degrees (PhD or PsyD) and are trained in both assessment and advanced psychotherapy."
          />
        </div>

        {/* Comparison table */}
        <div className="mt-10 bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="font-semibold text-foreground">Quick Comparison</h3>
            <p className="text-sm text-muted-foreground">Understanding the difference between provider types</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-6 py-3 font-medium text-foreground">Feature</th>
                  <th className="text-center px-4 py-3 font-medium text-[oklch(0.45_0.18_200)]">Therapist</th>
                  <th className="text-center px-4 py-3 font-medium text-[oklch(0.45_0.18_30)]">Psychiatrist</th>
                  <th className="text-center px-4 py-3 font-medium text-[oklch(0.45_0.18_280)]">Psychologist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ["Can prescribe medication", "✗", "✓", "✗"],
                  ["Provides talk therapy", "✓", "Some", "✓"],
                  ["Psychological testing", "✗", "✗", "✓"],
                  ["Typical session focus", "Therapy & coping", "Medication & diagnosis", "Assessment & therapy"],
                  ["Insurance coverage", "Widely covered", "Widely covered", "Widely covered"],
                ].map(([feature, therapist, psychiatrist, psychologist]) => (
                  <tr key={feature} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-3 text-foreground font-medium">{feature}</td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{therapist}</td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{psychiatrist}</td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{psychologist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Crisis banner */}
      <section className="container pb-8">
        <div className="bg-destructive/8 border border-destructive/20 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">In immediate danger?</h3>
            <p className="text-muted-foreground text-sm">
              If you or someone else is in immediate danger, call 911. For mental health crisis support, call or text 988 — free, confidential, 24/7.
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <a
              href="tel:911"
              className="bg-destructive text-destructive-foreground font-bold rounded-xl px-5 py-3 text-sm hover:opacity-90 transition-all shadow-sm"
            >
              Call 911
            </a>
            <a
              href="tel:988"
              className="bg-card border-2 border-destructive text-destructive font-bold rounded-xl px-5 py-3 text-sm hover:bg-destructive/5 transition-all"
            >
              Call 988
            </a>
          </div>
        </div>
      </section>

      {/* Quick access cards */}
      <section className="bg-muted/40 py-16">
        <div className="container">
          <h2 className="text-2xl font-semibold text-foreground mb-8">More ways we can help</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickCard
              href="tel:988"
              icon={<Phone className="w-6 h-6 text-destructive" />}
              title="Get Help Now (988)"
              description="Call or text 988 to reach the Suicide & Crisis Lifeline — free, confidential, 24/7."
            />
            <QuickCard
              href="/directory"
              icon={<Search className="w-6 h-6 text-primary" />}
              title="Browse by County"
              description="Explore therapists, psychiatrists, and psychologists in every Southern California county and city."
            />
            <QuickCard
              href="/benefits"
              icon={<Briefcase className="w-6 h-6 text-[oklch(0.58_0.12_155)]" />}
              title="Find Care by Insurance"
              description="Pick your insurance to see clinicians your plan lists, or look up your employer's Employee Assistance Program. Nothing is saved."
            />
            <QuickCard
              href="/free-resources"
              icon={<BookOpen className="w-6 h-6 text-[oklch(0.68_0.10_280)]" />}
              title="Free and Low-Cost Help"
              description="Community clinics, hotlines, and sliding scale providers near you."
            />
            <QuickCard
              href="/group-therapy"
              icon={<Users className="w-6 h-6 text-primary" />}
              title="Group Therapy"
              description="What each type of group does, from Dialectical Behavior Therapy to anger management, and where to find one."
            />
            <QuickCard
              href="/veterans"
              icon={<Flag className="w-6 h-6 text-primary" />}
              title="Veterans & Military Families"
              description="VA medical centers, Vet Centers, the Veterans Crisis Line, and TRICARE coverage."
            />
            <QuickCard
              href="/programs"
              icon={<Building2 className="w-6 h-6 text-primary" />}
              title="Medi-Cal (Medicaid) and Hospital Programs"
              description="Hospital behavioral health programs, Medi-Cal, and county behavioral health departments."
            />
            <QuickCard
              href="/eap"
              icon={<Briefcase className="w-6 h-6 text-primary" />}
              title="Employee Assistance Program"
              description="Free, confidential counseling through your employer's Employee Assistance Program."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container py-16">
        <h2 className="text-2xl font-semibold text-foreground mb-10 text-center">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Step
            number="1"
            title="Choose your provider type"
            description="Decide whether you need a therapist for talk therapy, a psychiatrist for medication, or a psychologist for assessment."
          />
          <Step
            number="2"
            title="Search by county and city"
            description="Browse verified providers across Southern California. Filter by insurance, telehealth, specialty, and availability."
          />
          <Step
            number="3"
            title="Connect with real support"
            description="Call, text, or book directly with providers. We never replace professional care."
          />
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold rounded-xl px-8 py-4 text-base shadow-sm hover:opacity-90 active:scale-95 transition-all"
          >
            <Play className="w-5 h-5" />
            Try it yourself
          </Link>
        </div>
      </section>


      {/* Interactive Demo */}
      <section className="container py-16">
        <div className="mb-8 text-center">
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-2 rounded-full mb-4 hover:bg-primary/20 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Try it yourself
          </Link>
          <h2 className="text-3xl font-bold text-foreground mb-3">See how it works</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Try a live walkthrough of the provider search — no account required.
          </p>
        </div>
        <InteractiveDemo />
      </section>




      {/* Safety disclaimer */}
      <section className="container py-12">
        <div className="bg-card border border-border rounded-2xl p-6 text-center max-w-2xl mx-auto">
          <Heart className="w-8 h-8 text-primary mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-2">Navigation, not treatment</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            TherapyCareNow is a mental health navigation platform. We help you find the right resources and providers, but we do not provide therapy, diagnosis, or clinical advice. For clinical care, please connect with a licensed mental health professional.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container flex flex-col gap-4 text-sm text-muted-foreground">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-primary" />
              <span>TherapyCareNow · Southern California</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              <Link href="/therapists" className="hover:text-foreground transition-colors">Therapists</Link>
              <Link href="/psychiatrists" className="hover:text-foreground transition-colors">Psychiatrists</Link>
              <Link href="/psychologists" className="hover:text-foreground transition-colors">Psychologists</Link>
              <Link href="/free-resources" className="hover:text-foreground transition-colors">Free and Low-Cost Help</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link>
            <Link href="/settings" className="hover:text-foreground transition-colors">Settings</Link>
            <span className="text-border">|</span>
            <Link href="/disclosures#data-risk" className="hover:text-foreground transition-colors">Data Risk Disclosure</Link>
            <Link href="/disclosures#privacy-risk" className="hover:text-foreground transition-colors">Privacy Risk Disclosure</Link>
            <Link href="/disclosures#misrepresentation" className="hover:text-foreground transition-colors">Misrepresentation Risk</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── Provider Category Card ────────────────────────────────────────────────────
function ProviderCategoryCard({
  href,
  icon,
  iconBg,
  accentColor,
  badgeColor,
  category,
  licenses,
  description,
  services,
  note,
  providerCount,
  featured = false,
}: {
  href: string;
  icon: React.ReactNode;
  iconBg: string;
  accentColor: string;
  badgeColor: string;
  category: string;
  providerCount?: string;
  licenses: string[];
  description: string;
  services: string[];
  note: string;
  featured?: boolean;
}) {
  return (
    <div className={`relative bg-card border-2 rounded-2xl p-6 flex flex-col transition-all hover:shadow-lg ${accentColor} ${featured ? 'ring-2 ring-primary/20' : ''}`}>
      {featured && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow">
            Includes Prescribers
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          {icon}
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground">{category}</h3>
          {providerCount && (
            <p className="text-sm text-muted-foreground font-medium">{providerCount} providers</p>
          )}
        </div>
      </div>

      {/* License badges */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {licenses.map((lic) => (
          <span key={lic} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>
            {lic}
          </span>
        ))}
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">{description}</p>

      {/* Services */}
      <ul className="space-y-1.5 mb-4">
        {services.map((s) => (
          <li key={s} className="flex items-start gap-2 text-sm text-foreground">
            <Check className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
            <span>{s}</span>
          </li>
        ))}
      </ul>

      {/* Note */}
      <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-5 leading-relaxed">{note}</p>

      {/* CTA */}
      <Link
        href={href}
        className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground font-semibold rounded-xl px-4 py-3 text-sm hover:opacity-90 active:scale-95 transition-all"
      >
        Find {category}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

// ── Quick Card ────────────────────────────────────────────────────────────────
function QuickCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link href={href} className="group block bg-card rounded-2xl border border-border p-6 hover:shadow-md hover:border-primary/30 transition-all">
      <div className="mb-4">{icon}</div>
      <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      <div className="mt-4 flex items-center gap-1 text-primary text-sm font-medium">
        Get started →
      </div>
    </Link>
  );
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}


// ── Interactive Demo ──────────────────────────────────────────────────────────
function InteractiveDemo() {
  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedConcern, setSelectedConcern] = useState<string | null>(null);

  const providerTypes = [
    { label: "Therapist", icon: "🧠", desc: "Talk therapy & counseling" },
    { label: "Psychiatrist", icon: "💊", desc: "Medication management" },
    { label: "Psychologist", icon: "📋", desc: "Testing & assessment" },
  ];
  const concerns = ["Anxiety", "Depression", "Trauma / PTSD", "ADHD", "Relationship issues", "Grief & loss"];
  const reset = () => { setStep(0); setSelectedType(null); setSelectedState(null); setSelectedConcern(null); };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden max-w-3xl mx-auto shadow-sm">
      <div className="h-1.5 bg-muted">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      <div className="p-8">
        {step === 0 && (
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Step 1 of 3</p>
            <h3 className="text-xl font-bold text-foreground mb-2">What type of provider are you looking for?</h3>
            <p className="text-sm text-muted-foreground mb-6">Choose the type that best matches your needs.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {providerTypes.map((t) => (
                <button key={t.label} onClick={() => { setSelectedType(t.label); setStep(1); }}
                  className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-center group">
                  <span className="text-3xl">{t.icon}</span>
                  <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 1 && (
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Step 2 of 3</p>
            <h3 className="text-xl font-bold text-foreground mb-2">Which county are you in?</h3>
            <p className="text-sm text-muted-foreground mb-6">We have verified {selectedType?.toLowerCase()}s across Southern California.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SOCAL_COUNTIES.map((c) => (
                <button key={c.slug} onClick={() => { setSelectedState(c.slug); setStep(2); }}
                  className="px-4 py-3 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-sm font-medium text-foreground hover:text-primary">{c.name}</button>
              ))}
            </div>
            <button onClick={() => setStep(0)} className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors">← Back</button>
          </div>
        )}
        {step === 2 && (
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Step 3 of 3</p>
            <h3 className="text-xl font-bold text-foreground mb-2">What are you dealing with?</h3>
            <p className="text-sm text-muted-foreground mb-6">Select your primary concern to refine your results.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {concerns.map((c) => (
                <button key={c} onClick={() => { setSelectedConcern(c); setStep(3); }}
                  className="px-4 py-3 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-sm font-medium text-foreground hover:text-primary">{c}</button>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors">← Back</button>
          </div>
        )}
        {step === 3 && (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Your personalized results are ready</h3>
            <p className="text-muted-foreground text-sm mb-2">
              We found <span className="font-semibold text-foreground">{selectedType}s</span> in{" "}
              <span className="font-semibold text-foreground">{SOCAL_COUNTIES.find((c) => c.slug === selectedState)?.name}</span> who specialize in{" "}
              <span className="font-semibold text-foreground">{selectedConcern}</span>.
            </p>
            <p className="text-xs text-muted-foreground mb-6">Click below to search real provider listings.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={`/find-therapist?category=${encodeURIComponent(selectedType ?? '')}&county=${encodeURIComponent(selectedState ?? '')}&concern=${encodeURIComponent(selectedConcern ?? '')}`}
                className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold rounded-xl px-6 py-3 hover:opacity-90 transition-all"
              >
                <Search className="w-4 h-4" />
                Search Real Providers
              </Link>
              <button onClick={reset}
                className="inline-flex items-center justify-center gap-2 border border-border rounded-xl px-6 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-all">
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Testimonials ──────────────────────────────────────────────────────────────
const TESTIMONIALS: {
  quote: string;
  name: string;
  location: string;
  rating: number;
  tag: string;
}[] = [
  {
    quote: "I had no idea where to start looking for a therapist who accepted my insurance. TherapyCareNow showed me options in my city within minutes. I found someone I really connect with.",
    name: "Marissa T.",
    location: "Austin, TX",
    rating: 5,
    tag: "Found a therapist",
  },
  {
    quote: "After struggling for months, I finally found a psychiatrist who specializes in ADHD near me. The search by specialty and city made it so easy. Highly recommend this site.",
    name: "DeShawn R.",
    location: "Atlanta, GA",
    rating: 5,
    tag: "Found a psychiatrist",
  },
  {
    quote: "My daughter needed a psychologist for testing. I was overwhelmed until I used TherapyCareNow. It filtered by telehealth and insurance — we had an appointment booked the same week.",
    name: "Linda K.",
    location: "Portland, OR",
    rating: 5,
    tag: "Found a psychologist",
  },
  {
    quote: "I was skeptical at first, but this platform is genuinely helpful. The comparison table explaining the difference between therapists, psychiatrists, and psychologists alone saved me hours of research.",
    name: "Carlos M.",
    location: "Miami, FL",
    rating: 5,
    tag: "Great resource",
  },
  {
    quote: "As someone without insurance, I used the Free and Low-Cost Help section to find sliding-scale therapists in my area. I'm now in weekly therapy for the first time in my life. Thank you.",
    name: "Priya S.",
    location: "Chicago, IL",
    rating: 5,
    tag: "Free & low-cost help",
  },
  {
    quote: "The site is clean, fast, and doesn't feel clinical or scary. It felt like a friend helping me navigate something overwhelming. I've already recommended it to three people.",
    name: "Jordan W.",
    location: "Denver, CO",
    rating: 5,
    tag: "Easy to use",
  },
];

function TestimonialCard({
  quote,
  name,
  location,
  rating,
  tag,
}: {
  quote: string;
  name: string;
  location: string;
  rating: number;
  tag: string;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <Quote className="w-6 h-6 text-primary/40 flex-shrink-0 mt-0.5" />
        <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">
          {tag}
        </span>
      </div>
      <p className="text-sm text-foreground leading-relaxed flex-1">"{quote}"</p>
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div>
          <p className="text-sm font-semibold text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{location}</p>
        </div>
        <div className="flex gap-0.5">
          {Array.from({ length: rating }).map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
      </div>
    </div>
  );
}
