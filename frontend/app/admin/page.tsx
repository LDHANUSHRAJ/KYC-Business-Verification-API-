"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchStats } from "@/lib/api";
import { AdminGate } from "@/components/admin/AdminGate";
import { StatsGrid } from "@/components/admin/StatsGrid";
import { ChartsRow } from "@/components/admin/ChartsRow";
import { LogsTable } from "@/components/admin/LogsTable";
import { KeysManager } from "@/components/admin/KeysManager";
import { cn } from "@/lib/utils";
import { ShieldCheck, LogOut } from "lucide-react";

type Tab = "overview" | "logs" | "keys";

function AdminDashboard({ secret, onLogout }: { secret: string; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchStats(secret).then(setStats);
  }, [secret]);

  return (
    <div className="min-h-screen bg-dot-grid bg-accent-glow">
      <header className="sticky top-0 z-50 border-b border-border bg-base/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-dim border border-accent/20 flex items-center justify-center">
              <ShieldCheck className="w-4.5 h-4.5 text-accent" strokeWidth={2.5} />
            </div>
            <span className="font-semibold tracking-tight">KYC Verify — Admin</span>
          </Link>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-sm text-muted hover:text-danger transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div className="flex gap-1 p-1 bg-base rounded-lg border border-border w-fit">
          {(
            [
              ["overview", "Overview"],
              ["logs", "Logs"],
              ["keys", "API Keys"],
            ] as [Tab, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                tab === value ? "bg-accent text-white shadow-accent-sm" : "text-fg-dim hover:text-fg"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            <StatsGrid stats={stats} />
            <ChartsRow stats={stats} />
          </div>
        )}

        {tab === "logs" && <LogsTable secret={secret} />}

        {tab === "keys" && <KeysManager secret={secret} />}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return <AdminGate>{(secret, onLogout) => <AdminDashboard secret={secret} onLogout={onLogout} />}</AdminGate>;
}
