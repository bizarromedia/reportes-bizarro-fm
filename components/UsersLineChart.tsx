"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompact, formatInt } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

type Props = {
  data: ChartPoint[];
  color: string;
  year: number;
};

export function UsersLineChart({ data, color, year }: Props) {
  return (
    <div>
      <div className="mb-4">
        <h3 className="font-black uppercase tracking-wide text-ink">Usuarios activos por semana · {year}</h3>
        <p className="text-sm text-slate-500">Una línea por semana con datos de GA4</p>
      </div>

      <div className="-mx-2 overflow-x-auto pb-2"><div style={{ minWidth: Math.max(data.length * 40, 320) }}><ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d4" vertical={false} />
          <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={12} tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v: number) => formatCompact(v)}
          />
          <Tooltip
            formatter={(value) => [formatInt(Number(value)), "Usuarios"]}
            labelFormatter={(label) => `Semana del ${label}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #d4d4d4", fontSize: 13 }}
          />
          <Line
            type="linear"
            dataKey="users"
            stroke={color}
            strokeWidth={2.5}
            dot={{ r: 4, strokeWidth: 0, fill: color }}
            activeDot={{ r: 7 }}
            animationDuration={600}
          />
        </LineChart>
      </ResponsiveContainer></div></div>
    </div>
  );
}
