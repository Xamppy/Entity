"use client"

import React from "react"
import { cn } from "@/lib/utils"

// ============================================
// AI Readiness Score — Radial Chart
// ============================================
// A cinematic radial gauge that communicates the score
// in under 2 seconds. Uses SVG for crisp rendering
// and CSS animations for the fill effect.

type ScoreRadialProps = {
  score: number
  maxScore?: number
  size?: number
  strokeWidth?: number
  label?: string
  className?: string
}

export function ScoreRadial({
  score,
  maxScore = 100,
  size = 200,
  strokeWidth = 10,
  label = "AI Readiness",
  className,
}: ScoreRadialProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const percentage = Math.min(score / maxScore, 1)
  const offset = circumference - percentage * circumference

  const getScoreColor = (s: number) => {
    if (s >= 75) return { stroke: "#34d399", glow: "rgba(52, 211, 153, 0.3)", text: "text-emerald" }
    if (s >= 50) return { stroke: "#fbbf24", glow: "rgba(251, 191, 36, 0.25)", text: "text-amber" }
    if (s >= 25) return { stroke: "#fb923c", glow: "rgba(251, 146, 60, 0.25)", text: "text-orange-400" }
    return { stroke: "#fb7185", glow: "rgba(251, 113, 133, 0.25)", text: "text-rose" }
  }

  const colors = getScoreColor(score)

  const getVerdict = (s: number) => {
    if (s >= 85) return "Excellent"
    if (s >= 60) return "Good"
    if (s >= 35) return "Needs Work"
    return "Not Ready"
  }

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="score-ring-glow -rotate-90"
          style={{
            filter: `drop-shadow(0 0 24px ${colors.glow})`,
          }}
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(63, 63, 70, 0.3)"
            strokeWidth={strokeWidth}
          />
          {/* Score arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
            style={{
              animation: "score-fill 1.2s ease-out forwards",
            }}
          />
          {/* Subtle gradient overlay on the arc */}
          <defs>
            <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.stroke} stopOpacity="1" />
              <stop offset="100%" stopColor={colors.stroke} stopOpacity="0.6" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("text-5xl font-display tabular-nums tracking-tight", colors.text)}>
            {score}
          </span>
          <span className="text-xs text-ink-faint mt-0.5 uppercase tracking-widest">
            / {maxScore}
          </span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className={cn("text-xs font-medium mt-0.5", colors.text)}>
          {getVerdict(score)}
        </p>
      </div>

      <style jsx>{`
        @keyframes score-fill {
          from {
            stroke-dashoffset: ${circumference};
          }
          to {
            stroke-dashoffset: ${offset};
          }
        }
      `}</style>
    </div>
  )
}
