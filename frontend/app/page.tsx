import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/hero/Hero";
import { PlaygroundCard } from "@/components/playground/PlaygroundCard";
import { ScanLine, Building2, ShieldCheck, Zap, Code2, Lock } from "lucide-react";

const FEATURES = [
  {
    icon: ScanLine,
    title: "OCR + Format Validation",
    desc: "Upload a PAN or GST document image and we extract, parse, and validate the format instantly.",
  },
  {
    icon: Building2,
    title: "Government Cross-Checks",
    desc: "Live verification against income tax and GSTN records, with name-match confidence scoring.",
  },
  {
    icon: Zap,
    title: "Sub-Second Responses",
    desc: "A single REST call returns a verdict, confidence score, and full audit trail in milliseconds.",
  },
  {
    icon: Code2,
    title: "One Clean Endpoint",
    desc: "POST an image or a raw number. Get structured JSON back. No SDKs, no queues, no polling.",
  },
  {
    icon: Lock,
    title: "Pay-Per-Call",
    desc: "API keys with usage limits and live call tracking — no subscriptions, no minimums.",
  },
  {
    icon: ShieldCheck,
    title: "Full Audit Trail",
    desc: "Every verification is logged with verdict, confidence, and timestamp for compliance review.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="bg-dot-grid pb-24">
        <Hero />

        {/* Playground */}
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-6" id="playground-section">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold tracking-tight">Live Playground</h2>
            <p className="text-muted text-sm mt-1">
              Use a real API key to verify a PAN or GST document right now.
            </p>
          </div>
          <PlaygroundCard />
        </section>

        {/* Features */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-semibold tracking-tight">Built for production KYC</h2>
            <p className="text-muted text-sm mt-1">Everything a lending or onboarding flow needs.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-5 hover:border-border-strong transition-colors">
                <div className="w-9 h-9 rounded-lg bg-accent-dim border border-accent/20 flex items-center justify-center mb-3">
                  <f.icon className="w-4.5 h-4.5 text-accent" />
                </div>
                <h3 className="font-medium mb-1">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-6 pt-16 pb-6">
          <div className="card-elevated p-10 text-center max-w-xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-mesh-hero opacity-[0.06]" />
            <h2 className="relative text-2xl font-semibold tracking-tight mb-2">
              Pay only for what you verify
            </h2>
            <p className="relative text-muted text-sm mb-6">
              No subscriptions. Request an API key with a call limit that fits your volume.
            </p>
            <div className="relative flex items-baseline justify-center gap-1 mb-7">
              <span className="text-4xl font-bold font-mono text-accent">₹2</span>
              <span className="text-muted text-sm">/ verification call</span>
            </div>
            <a
              href="mailto:hello@kycverify.dev?subject=API%20Key%20Request"
              className="relative w-14 h-14 mx-auto btn-circle"
            >
              <ShieldCheck className="w-5 h-5" />
            </a>
            <p className="relative text-xs text-muted mt-3">Request an API key</p>
          </div>
        </section>

        <footer className="max-w-6xl mx-auto px-6 pt-16 flex items-center justify-between text-xs text-muted border-t border-border pt-6">
          <span>KYC Verify API — built for fintechs, lending apps, and B2B SaaS platforms.</span>
          <a href="#playground" className="btn-ghost !px-4 !py-1.5 text-xs">
            Try it live →
          </a>
        </footer>
      </main>
    </>
  );
}
