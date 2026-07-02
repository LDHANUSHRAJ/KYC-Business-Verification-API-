"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const VERDICT_COLORS: Record<string, string> = {
  VALID: "#22c55e",
  VERIFIED: "#22c55e",
  INVALID: "#ef4444",
  UNVERIFIED: "#ef4444",
  PROBABLE: "#f59e0b",
  PARTIAL: "#f59e0b",
};

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #E6E1D6",
  borderRadius: 8,
  fontSize: 12,
  color: "#1B1810",
  boxShadow: "0 8px 24px rgba(27,24,16,0.12)",
};

export function ChartsRow({ stats }: { stats: any }) {
  const byType = (stats?.by_type ?? []).map((d: any) => ({ name: d.type, count: d.count }));
  const byVerdict = (stats?.by_verdict ?? []).filter((d: any) => d.verdict);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-5">
        <h3 className="label mb-4">By Document Type</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byType}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D6" vertical={false} />
            <XAxis dataKey="name" stroke="#8C8677" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#8C8677" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(79,70,229,0.06)" }} />
            <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-5">
        <h3 className="label mb-4">By Verdict</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={byVerdict}
              dataKey="count"
              nameKey="verdict"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
            >
              {byVerdict.map((d: any) => (
                <Cell key={d.verdict} fill={VERDICT_COLORS[d.verdict?.toUpperCase()] ?? "#666"} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "#8C8677" }}
              formatter={(value) => <span style={{ color: "#5B5548" }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
