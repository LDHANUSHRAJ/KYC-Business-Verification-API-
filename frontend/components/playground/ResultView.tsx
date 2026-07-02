import { VerdictBadge } from "@/components/ui/Badge";
import { CheckCircle2, XCircle, AlertTriangle, HelpCircle } from "lucide-react";

function verdictIcon(verdict: string) {
  switch (verdict?.toUpperCase()) {
    case "VALID":
    case "VERIFIED":
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    case "INVALID":
    case "UNVERIFIED":
      return <XCircle className="w-5 h-5 text-danger" />;
    case "PROBABLE":
    case "PARTIAL":
      return <AlertTriangle className="w-5 h-5 text-warning" />;
    default:
      return <HelpCircle className="w-5 h-5 text-muted" />;
  }
}

function verdictBarColor(verdict: string) {
  switch (verdict?.toUpperCase()) {
    case "VALID":
    case "VERIFIED":
      return "bg-green-500";
    case "INVALID":
    case "UNVERIFIED":
      return "bg-danger";
    case "PROBABLE":
    case "PARTIAL":
      return "bg-warning";
    default:
      return "bg-accent";
  }
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/60 last:border-0">
      <span className="text-xs text-muted uppercase tracking-widest">{label}</span>
      <span className="text-sm font-mono text-fg-dim text-right">{String(value)}</span>
    </div>
  );
}

export function ResultView({ result }: { result: any }) {
  if (result.detail) {
    return (
      <div className="card p-5 border-danger/30 bg-red-500/5">
        <div className="flex items-center gap-2 text-danger text-sm font-medium">
          <XCircle className="w-4 h-4" />
          {result.detail}
        </div>
      </div>
    );
  }

  const pct = Math.round((result.confidence_score ?? 0) * 100);

  return (
    <div className="card-elevated p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {verdictIcon(result.verdict)}
          <VerdictBadge verdict={result.verdict} />
        </div>
        <div className="text-right">
          <div className="text-xs text-muted uppercase tracking-widest">Confidence</div>
          <div className="text-lg font-mono font-semibold text-fg">{pct}%</div>
        </div>
      </div>

      <div className="h-1.5 w-full bg-base rounded-full overflow-hidden mb-5">
        <div
          className={`h-full transition-all duration-500 rounded-full ${verdictBarColor(result.verdict)}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="space-y-0">
        <Row label="PAN Number" value={result.pan_number} />
        <Row label="GSTIN" value={result.gstin} />
        <Row label="Taxpayer Type" value={result.taxpayer_type} />
        <Row label="State" value={result.state} />
        <Row label="Embedded PAN" value={result.embedded_pan} />
        <Row label="Name Extracted" value={result.name_extracted} />
        <Row label="Business Name Extracted" value={result.business_name_extracted} />
        <Row label="Legal Name" value={result.legal_name} />
        <Row label="Trade Name" value={result.trade_name} />
        <Row label="Name Match" value={result.name_match !== undefined ? String(result.name_match) : undefined} />
        <Row label="Govt Verified" value={result.govt_verified !== undefined ? String(result.govt_verified) : result.govt_active !== undefined ? String(result.govt_active) : undefined} />
        <Row label="Govt Status" value={result.govt_status} />
        <Row label="Registration Date" value={result.registration_date} />
        <Row label="Latency" value={result.latency_ms !== undefined ? `${result.latency_ms}ms` : undefined} />
      </div>

      {result.factors?.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-xs text-muted uppercase tracking-widest mb-2">Factors</div>
          <div className="flex flex-wrap gap-1.5">
            {result.factors.map((f: string) => (
              <span
                key={f}
                className="text-xs font-mono px-2 py-0.5 rounded-md border border-border bg-base text-fg-dim"
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
