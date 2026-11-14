"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Brush,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDuration, formatInt } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

type Metric = "users" | "timeOnSite";

const METRICS: Record<Metric, { label: string; format: (v: number) => string }> = {
  users: { label: "Usuarios", format: (v) => formatInt(v) },
  timeOnSite: { label: "Tiempo en el sitio", format: (v) => formatDuration(v) },
};

type Props = {
  data: ChartPoint[];
  color: string;
};

export function TrafficChart({ data, color }: Props) {
  const [metric, setMetric] = useState<Metric>("users");
  const config = METRICS[metric];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-black uppercase tracking-wide text-ink">Evolución del tráfico web</h3>
          <p className="text-sm text-slate-500">Arrastra el selector inferior para acotar el periodo</p>
        </div>
        <div role="tablist" className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
          {(Object.keys(METRICS) as Metric[]).map((key) => (
            <button
              key={key}
              role="tab"
              aria-selected={metric === key}
              onClick={() => setMetric(key)}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                metric === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {METRICS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="-mx-2 overflow-x-auto pb-2"><div style={{ minWidth: Math.max(data.length * 40, 320) }}><ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d4" vertical={false} />
          <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={12} tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={metric === "users" ? 60 : 70}
            tickFormatter={(v: number) => config.format(v)}
          />
          <Tooltip
            formatter={(value) => [config.format(Number(value)), config.label]}
            labelFormatter={(label) => `Semana del ${label}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #d4d4d4", fontSize: 13 }}
          />
          <Area
            key={metric}
            type="monotone"
            dataKey={metric}
            stroke={color}
            strokeWidth={2.5}
            fill="url(#trafficFill)"
            dot={{ r: 3, strokeWidth: 0, fill: color }}
            activeDot={{ r: 6 }}
            animationDuration={600}
          />
          <Brush dataKey="label" height={24} stroke={color} travellerWidth={10} />
        </AreaChart>
      </ResponsiveContainer></div></div>
    </div>
  );
}
