"use client"

import React from "react"
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts"

// ============================================
// Category Radar — AI Readiness Breakdown
// ============================================
// Radar chart showing the 5 scoring categories.
// Uses iris/purple with Observatory dark theme.

type CategoryDataPoint = {
  category: string
  score: number
  fullMark: number
}

type CategoryRadarProps = {
  data: CategoryDataPoint[]
  className?: string
}

export function CategoryRadar({ data, className }: CategoryRadarProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-ink-muted">Category Radar</h3>
      </div>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid
              stroke="rgba(63, 63, 70, 0.4)"
              gridType="polygon"
            />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fontSize: 10, fill: "#a1a1aa" }}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#a78bfa"
              strokeWidth={2}
              fill="#a78bfa"
              fillOpacity={0.15}
              dot={{
                r: 3,
                fill: "#a78bfa",
                stroke: "#09090b",
                strokeWidth: 1.5,
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
