import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-base/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-accent-dim border border-accent/20 flex items-center justify-center group-hover:shadow-accent-sm transition-shadow">
            <ShieldCheck className="w-4.5 h-4.5 text-accent" strokeWidth={2.5} />
          </div>
          <span className="font-semibold tracking-tight">KYC Verify</span>
        </Link>

        <nav className="hidden sm:flex items-center gap-8 text-sm text-fg-dim">
          <a href="#playground" className="hover:text-fg transition-colors">
            Playground
          </a>
          <a href="#pricing" className="hover:text-fg transition-colors">
            Pricing
          </a>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="hover:text-fg transition-colors"
          >
            API Docs
          </a>
        </nav>

        <Link href="/admin" className="btn-ghost !px-4 !py-2 text-sm">
          Admin
        </Link>
      </div>
    </header>
  );
}
