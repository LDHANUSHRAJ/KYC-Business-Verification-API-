"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchStats } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Lock } from "lucide-react";

const STORAGE_KEY = "kyc_admin_secret";

export function AdminGate({
  children,
}: {
  children: (secret: string, onLogout: () => void) => React.ReactNode;
}) {
  const [secret, setSecret] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) setSecret(stored);
    setHydrated(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setChecking(true);
    try {
      const res = await fetchStats(input.trim());
      if (res.detail) {
        toast.error("Invalid admin secret.");
      } else {
        sessionStorage.setItem(STORAGE_KEY, input.trim());
        setSecret(input.trim());
      }
    } catch {
      toast.error("Could not reach the API.");
    } finally {
      setChecking(false);
    }
  }

  function onLogout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSecret(null);
    setInput("");
  }

  if (!hydrated) return null;

  if (!secret) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dot-grid bg-accent-glow px-6">
        <form onSubmit={handleSubmit} className="card-elevated p-8 w-full max-w-sm text-center">
          <div className="w-10 h-10 rounded-lg bg-accent-dim border border-accent/20 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-4.5 h-4.5 text-accent" />
          </div>
          <h1 className="font-semibold text-lg mb-1">Admin Access</h1>
          <p className="text-sm text-muted mb-6">Enter the admin secret to continue.</p>
          <Input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Admin secret"
            className="mb-4 text-center"
            autoFocus
          />
          <Button type="submit" loading={checking} className="w-full">
            Unlock
          </Button>
        </form>
      </div>
    );
  }

  return <>{children(secret, onLogout)}</>;
}
