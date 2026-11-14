"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartPoint } from "@/lib/types";

type Props = {
  data: ChartPoint[];
  color: string;
  currency: string;
};

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 2 }).format(value);

export function EarningsChart({ data, color, currency }: Props) {
  return (
    <div>
      <div className="mb-4">
        <h3 className="font-black uppercase tracking-wide text-ink">Ingresos semanales de AdSense</h3>
        <p className="text-sm text-slate-500">Ingresos estimados por semana ({currency})</p>
      </div>

      <div className="-mx-2 overflow-x-auto pb-2"><div style={{ minWidth: Math.max(data.length * 40, 320) }}><ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d4" vertical={false} />
          <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={12} tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(v: number) => money(v, currency)}
          />
          <Tooltip
            formatter={(value) => [money(Number(value), currency), "Ingresos"]}
            labelFormatter={(label) => `Semana del ${label}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #d4d4d4", fontSize: 13 }}
            cursor={{ fill: "#f1f5f9" }}
          />
          <Bar dataKey="earnings" name="Ingresos" fill={color} radius={[6, 6, 0, 0]} maxBarSize={36} animationDuration={600} />
        </BarChart>
      </ResponsiveContainer></div></div>
    </div>
  );
}
