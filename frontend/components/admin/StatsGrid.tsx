import { formatNumber } from "@/lib/utils";
import { Activity, FileText, Building2, CalendarClock } from "lucide-react";

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string | number;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="label">{label}</span>
        <Icon className="w-4 h-4 text-muted" />
      </div>
      <div className="text-2xl font-mono font-semibold text-fg">{value}</div>
    </div>
  );
}

export function StatsGrid({ stats }: { stats: any }) {
  const today = stats?.today ?? {};
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={Activity}
        label="Total Verifications"
        value={formatNumber(stats?.total_verifications ?? 0)}
      />
      <StatCard icon={CalendarClock} label="Today" value={formatNumber(today.total ?? 0)} />
      <StatCard icon={FileText} label="PAN Today" value={formatNumber(today.pan ?? 0)} />
      <StatCard icon={Building2} label="GST Today" value={formatNumber(today.gst ?? 0)} />
    </div>
  );
}
