"use client";

import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompact, formatInt } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

type SeriesKey = "clicks" | "ctr";

type Props = {
  data: ChartPoint[];
  clicksColor: string;
  ctrColor: string;
};

const formatPercent = (v: number) => `${v.toLocaleString("es-MX", { maximumFractionDigits: 2 })}%`;

export function SearchChart({ data, clicksColor, ctrColor }: Props) {
  const [hidden, setHidden] = useState<Record<SeriesKey, boolean>>({ clicks: false, ctr: false });
  const toggle = (key: SeriesKey) => setHidden((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div>
      <div className="mb-4">
        <h3 className="font-black uppercase tracking-wide text-ink">Clics y CTR de búsqueda</h3>
        <p className="text-sm text-slate-500">Search Console · da clic en la leyenda para mostrar u ocultar una serie</p>
      </div>

      <div className="-mx-2 overflow-x-auto pb-2"><div style={{ minWidth: Math.max(data.length * 40, 320) }}><ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d4" vertical={false} />
          <XAxis dataKey="label" interval="preserveStartEnd" minTickGap={12} tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis
            yAxisId="clicks"
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v: number) => formatCompact(v)}
          />
          <YAxis
            yAxisId="ctr"
            orientation="right"
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={60}
            tickFormatter={(v: number) => formatPercent(v)}
          />
          <Tooltip
            formatter={(value, name) =>
              name === "CTR" ? [formatPercent(Number(value)), String(name)] : [formatInt(Number(value)), String(name)]
            }
            labelFormatter={(label) => `Semana del ${label}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #d4d4d4", fontSize: 13 }}
            cursor={{ fill: "#f1f5f9" }}
          />
          <Legend
            onClick={(item) => {
              const key = item.dataKey as SeriesKey;
              if (key === "clicks" || key === "ctr") toggle(key);
            }}
            wrapperStyle={{ cursor: "pointer", fontSize: 13 }}
          />
          <Bar
            yAxisId="clicks"
            dataKey="clicks"
            name="Clics"
            fill={clicksColor}
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            hide={hidden.clicks}
            animationDuration={600}
          />
          <Line
            yAxisId="ctr"
            dataKey="ctr"
            name="CTR"
            type="linear"
            stroke={ctrColor}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 0, fill: ctrColor }}
            activeDot={{ r: 6 }}
            hide={hidden.ctr}
            animationDuration={600}
          />
        </ComposedChart>
      </ResponsiveContainer></div></div>
    </div>
  );
}
