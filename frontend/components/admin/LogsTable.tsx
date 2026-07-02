"use client";

import { useEffect, useState } from "react";
import { fetchLogs } from "@/lib/api";
import { VerdictBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { format } from "date-fns";
import { RefreshCw } from "lucide-react";

const TYPES = ["", "PAN", "GST", "BUSINESS"];
const VERDICTS = ["", "VALID", "INVALID", "PROBABLE", "VERIFIED", "PARTIAL", "UNVERIFIED"];
const PAGE_SIZE = 20;

export function LogsTable({ secret }: { secret: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [type, setType] = useState("");
  const [verdict, setVerdict] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchLogs(secret, {
        type: type || undefined,
        verdict: verdict || undefined,
        limit: PAGE_SIZE,
        offset,
      });
      setLogs(res.logs ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, verdict, offset]);

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="label">Audit Logs</h3>
        <div className="flex items-center gap-2">
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setOffset(0);
            }}
            className="bg-base border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-fg-dim focus:outline-none focus:border-accent/50"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t || "All types"}
              </option>
            ))}
          </select>
          <select
            value={verdict}
            onChange={(e) => {
              setVerdict(e.target.value);
              setOffset(0);
            }}
            className="bg-base border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-fg-dim focus:outline-none focus:border-accent/50"
          >
            {VERDICTS.map((v) => (
              <option key={v} value={v}>
                {v || "All verdicts"}
              </option>
            ))}
          </select>
          <button onClick={load} className="text-muted hover:text-fg transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted uppercase tracking-widest border-b border-border">
              <th className="pb-2 pr-4 font-medium">Type</th>
              <th className="pb-2 pr-4 font-medium">Document</th>
              <th className="pb-2 pr-4 font-medium">Client</th>
              <th className="pb-2 pr-4 font-medium">Verdict</th>
              <th className="pb-2 pr-4 font-medium">Confidence</th>
              <th className="pb-2 pr-4 font-medium">IP</th>
              <th className="pb-2 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-4 font-mono text-xs text-fg-dim">{log.type}</td>
                <td className="py-2.5 pr-4 font-mono text-xs">{log.document_number}</td>
                <td className="py-2.5 pr-4 text-fg-dim">{log.api_keys?.client_name ?? "—"}</td>
                <td className="py-2.5 pr-4">
                  <VerdictBadge verdict={log.verdict} />
                </td>
                <td className="py-2.5 pr-4 font-mono text-xs text-fg-dim">
                  {log.confidence_score != null ? `${Math.round(log.confidence_score * 100)}%` : "—"}
                </td>
                <td className="py-2.5 pr-4 font-mono text-xs text-muted">{log.ip_address ?? "—"}</td>
                <td className="py-2.5 font-mono text-xs text-muted whitespace-nowrap">
                  {log.created_at ? format(new Date(log.created_at), "MMM d, HH:mm") : "—"}
                </td>
              </tr>
            ))}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted text-sm">
                  No logs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <Button
          type="button"
          variant="ghost"
          className="!px-3 !py-1.5 text-xs"
          disabled={offset === 0}
          onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
        >
          Previous
        </Button>
        <span className="text-xs text-muted font-mono">Offset {offset}</span>
        <Button
          type="button"
          variant="ghost"
          className="!px-3 !py-1.5 text-xs"
          disabled={logs.length < PAGE_SIZE}
          onClick={() => setOffset(offset + PAGE_SIZE)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
