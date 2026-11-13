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
import { formatInt } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

type SeriesKey = "reach" | "interactions";

type Props = {
  data: ChartPoint[];
  reachColor: string;
  interactionsColor: string;
};

export function ReachEngagementChart({ data, reachColor, interactionsColor }: Props) {
  // Series ocultas al pulsar la leyenda.
  const [hidden, setHidden] = useState<Record<SeriesKey, boolean>>({ reach: false, interactions: false });

  const toggle = (key: SeriesKey) => setHidden((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div>
      <div className="mb-4">
        <h3 className="font-semibold text-slate-900">Alcance vs interacciones</h3>
        <p className="text-sm text-slate-500">Pulsa la leyenda para mostrar u ocultar una serie</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
          <YAxis
            yAxisId="reach"
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={70}
            tickFormatter={(v: number) => formatInt(v)}
          />
          <YAxis
            yAxisId="interactions"
            orientation="right"
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            width={60}
            tickFormatter={(v: number) => formatInt(v)}
          />
          <Tooltip
            formatter={(value, name) => [formatInt(Number(value)), String(name)]}
            labelFormatter={(label) => `Semana del ${label}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
            cursor={{ fill: "#f1f5f9" }}
          />
          <Legend
            onClick={(item) => {
              const key = item.dataKey as SeriesKey;
              if (key === "reach" || key === "interactions") toggle(key);
            }}
            wrapperStyle={{ cursor: "pointer", fontSize: 13 }}
          />
          <Bar
            yAxisId="reach"
            dataKey="reach"
            name="Alcance"
            fill={reachColor}
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            hide={hidden.reach}
            animationDuration={600}
          />
          <Line
            yAxisId="interactions"
            dataKey="interactions"
            name="Interacciones"
            type="monotone"
            stroke={interactionsColor}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 0, fill: interactionsColor }}
            activeDot={{ r: 6 }}
            hide={hidden.interactions}
            animationDuration={600}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
