"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartPoint {
  name: string;
  revenue: number;
  count: number;
}

export function AdminRevenueChart({ data }: { data: ChartPoint[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
          />
          <Tooltip
            cursor={{ fill: "rgba(204, 251, 241, 0.35)" }}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #cbd5e1",
              fontSize: "12px",
              boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
            }}
            formatter={(value: number, name: string) =>
              name === "revenue"
                ? [`₹${value.toLocaleString("en-IN")}`, "Estimated Value"]
                : [value, "Bookings"]
            }
          />
          <Bar dataKey="revenue" fill="#0F766E" radius={[8, 8, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
