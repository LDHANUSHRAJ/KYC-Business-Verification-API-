import { IconRail } from "@/components/hero/IconRail";
import { ArrowUpLeft, ArrowUpRight, FileText, Building2, ShieldCheck, Zap, Star } from "lucide-react";

export function Hero() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
      <div className="relative rounded-[2.5rem] overflow-hidden bg-mesh-hero shadow-floaty min-h-[560px] sm:min-h-[640px] p-4 sm:p-6">
        {/* top pill nav */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <a
            href="#playground"
            className="glass-dark rounded-full pl-2 pr-4 py-2 flex items-center gap-2 text-white text-sm font-medium hover:bg-white/15 transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </span>
            PAN
          </a>

          <div className="hidden sm:flex glass-dark rounded-full px-6 py-2.5 items-center gap-6 divide-x divide-white/15 text-white">
            <div className="pr-6">
              <div className="text-[10px] uppercase tracking-widest text-white/50">Document</div>
              <div className="text-sm font-medium">PAN &amp; GST</div>
            </div>
            <div className="pl-6 pr-6">
              <div className="text-[10px] uppercase tracking-widest text-white/50">Mode</div>
              <div className="text-sm font-medium">Instant OCR</div>
            </div>
            <div className="pl-6">
              <div className="text-[10px] uppercase tracking-widest text-white/50">Status</div>
              <div className="text-sm font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse2" />
                Live
              </div>
            </div>
          </div>

          <a
            href="#playground"
            className="glass-dark rounded-full pl-4 pr-2 py-2 flex items-center gap-2 text-white text-sm font-medium hover:bg-white/15 transition-colors"
          >
            GST
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>

        {/* icon rail */}
        <div className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-10">
          <IconRail />
        </div>

        {/* headline */}
        <div className="relative z-10 mt-20 sm:mt-24 md:pl-24 max-w-xl">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.05] animate-fade-in">
            Trust, Verified Instantly
          </h1>
          <p className="text-white/70 text-base sm:text-lg mt-5 max-w-sm animate-fade-in">
            Upload a PAN or GST document — or pass the number directly — and get a
            government-checked verdict back in milliseconds.
          </p>
        </div>

        {/* bottom-left floating stat card */}
        <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:left-24 z-10 glass rounded-2xl p-4 w-[200px] sm:w-[220px] animate-float">
          <p className="text-xs text-fg-dim leading-snug mb-3">
            Built for fintechs, lending apps &amp; B2B onboarding flows.
          </p>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold font-mono text-fg">50K+</div>
              <div className="text-[10px] uppercase tracking-widest text-muted">Verifications</div>
            </div>
            <div className="flex -space-x-2">
              {[FileText, Building2, ShieldCheck].map((Icon, i) => (
                <span
                  key={i}
                  className="w-7 h-7 rounded-full bg-accent-dim border-2 border-white flex items-center justify-center"
                >
                  <Icon className="w-3.5 h-3.5 text-accent" />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* bottom-right floating sample result card */}
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-10 glass rounded-2xl p-4 w-[240px] sm:w-[260px]">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted mb-1">Sample response</div>
              <div className="font-semibold text-fg text-sm">PAN Verification</div>
            </div>
            <span className="verdict-valid">VALID</span>
          </div>
          <p className="text-xs text-fg-dim mono mb-3">ABCDE••••F &middot; Confidence 96%</p>
          <div className="flex items-center gap-4 text-xs text-muted mb-3">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-accent" /> 380ms
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-accent" /> Govt. matched
            </span>
          </div>
          <div className="relative flex justify-end">
            <div className="absolute -left-2 -bottom-2 w-11 h-11 rounded-full bg-accent flex items-center justify-center shadow-floaty border-4 border-white">
              <ShieldCheck className="w-4.5 h-4.5 text-white" />
            </div>
            <a
              href="#playground"
              className="w-9 h-9 rounded-full bg-base flex items-center justify-center hover:bg-border transition-colors"
            >
              <ArrowUpRight className="w-4 h-4 text-fg" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
