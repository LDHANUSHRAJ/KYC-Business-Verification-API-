"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchKeys, createKey, deactivateKey } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Plus, Power, X } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export function KeysManager({ secret }: { secret: string }) {
  const [keys, setKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [clientName, setClientName] = useState("");
  const [callsLimit, setCallsLimit] = useState("10000");
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchKeys(secret);
      setKeys(res.keys ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim()) {
      toast.error("Client name is required.");
      return;
    }
    setCreating(true);
    try {
      const res = await createKey(secret, {
        client_name: clientName.trim(),
        calls_limit: Number(callsLimit) || 10000,
        notes,
      });
      if (res.api_key) {
        toast.success(`Key created for ${res.client_name}`);
        navigator.clipboard?.writeText(res.api_key).catch(() => {});
        toast.message("API key copied to clipboard", { description: res.api_key });
        setClientName("");
        setCallsLimit("10000");
        setNotes("");
        setShowForm(false);
        load();
      } else {
        toast.error(res.detail ?? "Failed to create key.");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDeactivate(id: string) {
    await deactivateKey(secret, id);
    toast.success("Key deactivated.");
    load();
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="label">API Keys</h3>
        <Button
          type="button"
          className="!px-3 !py-1.5 text-xs"
          onClick={() => setShowForm((s) => !s)}
        >
          {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showForm ? "Cancel" : "New Key"}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="grid sm:grid-cols-3 gap-3 mb-5 p-4 bg-base rounded-lg border border-border">
          <Input
            placeholder="Client name"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          />
          <Input
            type="number"
            placeholder="Calls limit"
            value={callsLimit}
            onChange={(e) => setCallsLimit(e.target.value)}
          />
          <Input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Button type="submit" loading={creating} className="sm:col-span-3">
            Create Key
          </Button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted uppercase tracking-widest border-b border-border">
              <th className="pb-2 pr-4 font-medium">Client</th>
              <th className="pb-2 pr-4 font-medium">Usage</th>
              <th className="pb-2 pr-4 font-medium">Status</th>
              <th className="pb-2 pr-4 font-medium">Notes</th>
              <th className="pb-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-4">{k.client_name}</td>
                <td className="py-2.5 pr-4 font-mono text-xs text-fg-dim">
                  {formatNumber(k.calls_used)} / {formatNumber(k.calls_limit)}
                </td>
                <td className="py-2.5 pr-4">
                  <span
                    className={
                      k.is_active
                        ? "verdict-valid"
                        : "verdict-invalid"
                    }
                  >
                    {k.is_active ? "ACTIVE" : "INACTIVE"}
                  </span>
                </td>
                <td className="py-2.5 pr-4 text-xs text-muted max-w-[200px] truncate">{k.notes || "—"}</td>
                <td className="py-2.5 text-right">
                  {k.is_active && (
                    <button
                      onClick={() => handleDeactivate(k.id)}
                      className="text-muted hover:text-danger transition-colors"
                      title="Deactivate"
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!loading && keys.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted text-sm">
                  No API keys yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
