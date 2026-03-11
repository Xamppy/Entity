"use client"

import React from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

// ============================================
// Trend Chart — AI Readiness Score Over Time
// ============================================
// Minimal area chart with Observatory aesthetic.
// Uses emerald gradient fill on dark canvas.

type TrendDataPoint = {
  date: string
  score: number
  label?: string
}

type TrendChartProps = {
  data: TrendDataPoint[]
  className?: string
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-ink-ghost/40 bg-canvas-raised px-3 py-2 shadow-xl">
      <p className="text-[11px] text-ink-faint mb-0.5">{label}</p>
      <p className="text-sm font-display text-emerald tabular-nums">
        {payload[0].value}
        <span className="text-ink-faint text-[10px] ml-0.5">/100</span>
      </p>
    </div>
  )
}

export function TrendChart({ data, className }: TrendChartProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-ink-muted">Score History</h3>
        <span className="text-[11px] text-ink-faint">Last 8 weeks</span>
      </div>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(63, 63, 70, 0.3)"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#52525b" }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: "#52525b" }}
              axisLine={false}
              tickLine={false}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#34d399"
              strokeWidth={2}
              fill="url(#scoreGradient)"
              dot={false}
              activeDot={{
                r: 4,
                fill: "#34d399",
                stroke: "#09090b",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
