import type { Page } from "playwright"
import type { INPMetrics } from "@/types"

// ============================================
// INP (Interaction to Next Paint) Extractor
// ============================================
//
// IMPORTANT - Docker Container Considerations:
// Measuring INP inside a Playwright container is tricky because
// it depends on CPU resources. When running in Docker:
//
// 1. The container MUST have at least 1GB RAM to avoid false
//    positives for slow INP (resource starvation causes inflated metrics)
// 2. We flag measurements as unreliable when we detect resource
//    constraints (high CPU throttling indicators)
// 3. We take multiple samples and use the 75th percentile (P75)
//    to reduce noise from container scheduling jitter
// 4. Use --ipc=host flag on the Docker container to prevent
//    Chromium shared memory issues that affect timing
//

// Extend PerformanceEventTiming to include interactionId (Chrome 96+)
// and PerformanceObserverInit to include durationThreshold
declare global {
  interface PerformanceEventTiming {
    interactionId?: number
  }
  interface PerformanceObserverInit {
    durationThreshold?: number
  }
}

const INP_SAMPLE_COUNT = 5
const INP_GOOD_THRESHOLD = 200 // ms - "good" INP per Google
const INP_NEEDS_IMPROVEMENT = 500 // ms - "needs improvement"

/**
 * Measures Interaction to Next Paint (INP) using Playwright.
 *
 * Takes multiple samples and reports P75 to account for
 * Docker container resource variability.
 *
 * @param page - Playwright page instance
 * @returns INP metrics with reliability indicator
 */
export async function measureINP(page: Page): Promise<INPMetrics> {
  try {
    // Inject the web-vitals library for accurate measurement
    // We use the PerformanceObserver API as fallback
    const inpValues = await page.evaluate(async (sampleCount: number) => {
      const samples: number[] = []

      // Use PerformanceObserver to capture Event Timing entries
      const getINPFromEventTiming = (): Promise<number | null> => {
        return new Promise((resolve) => {
          const interactions = new Map<number, number>()
          let timeout: ReturnType<typeof setTimeout>

          try {
            const observer = new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                const eventEntry = entry as PerformanceEventTiming
                // Group by interactionId to find the longest event in each interaction
                if (eventEntry.interactionId && eventEntry.interactionId > 0) {
                  const existing = interactions.get(eventEntry.interactionId) ?? 0
                  const duration = eventEntry.duration
                  if (duration > existing) {
                    interactions.set(eventEntry.interactionId, duration)
                  }
                }
              }

              // Reset timeout - wait for more entries
              clearTimeout(timeout)
              timeout = setTimeout(() => {
                observer.disconnect()
                if (interactions.size === 0) {
                  resolve(null)
                  return
                }
                // INP is the worst interaction (P98 for large sets, worst for small)
                const sorted = Array.from(interactions.values()).sort(
                  (a, b) => b - a
                )
                const idx = Math.min(
                  Math.floor(sorted.length * 0.02),
                  sorted.length - 1
                )
                resolve(sorted[idx] ?? null)
              }, 3000)
            })

            observer.observe({
              type: "event",
              buffered: true,
              durationThreshold: 16,
            })

            // Timeout after 5s if no interactions observed
            timeout = setTimeout(() => {
              observer.disconnect()
              resolve(null)
            }, 5000)
          } catch {
            resolve(null)
          }
        })
      }

      for (let i = 0; i < sampleCount; i++) {
        const value = await getINPFromEventTiming()
        if (value !== null) {
          samples.push(value)
        }
      }

      return samples
    }, INP_SAMPLE_COUNT)

    if (!inpValues || inpValues.length === 0) {
      return {
        inp: null,
        isReliable: false,
        sampleSize: 0,
        containerCpuWarning: false,
      }
    }

    // Simulate interactions to trigger INP measurement
    await simulateUserInteractions(page)

    // Calculate P75 from samples
    const sorted = [...inpValues].sort((a, b) => a - b)
    const p75Index = Math.floor(sorted.length * 0.75)
    const inpP75 = sorted[p75Index] ?? sorted[sorted.length - 1]!

    // Detect if we're in a resource-constrained container
    // High variance between samples suggests CPU throttling
    const variance = calculateVariance(sorted)
    const containerCpuWarning = variance > 100 || inpP75 > INP_NEEDS_IMPROVEMENT

    return {
      inp: Math.round(inpP75),
      isReliable: !containerCpuWarning && inpValues.length >= 3,
      sampleSize: inpValues.length,
      containerCpuWarning,
    }
  } catch {
    return {
      inp: null,
      isReliable: false,
      sampleSize: 0,
      containerCpuWarning: true,
    }
  }
}

/**
 * Simulates realistic user interactions to trigger INP events.
 * Clicks on interactive elements and types in inputs.
 */
async function simulateUserInteractions(page: Page): Promise<void> {
  try {
    // Click on the first visible button or link
    const interactiveSelectors = [
      'button:visible',
      'a[href]:visible',
      'input:visible',
      '[role="button"]:visible',
      'details > summary:visible',
    ]

    for (const selector of interactiveSelectors) {
      const element = await page.$(selector)
      if (element) {
        await element.click({ force: true }).catch(() => {})
        await page.waitForTimeout(100)
        break
      }
    }

    // Scroll to trigger lazy-loaded content
    await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight / 2)
    })
    await page.waitForTimeout(200)
  } catch {
    // Non-critical: interaction simulation is best-effort
  }
}

/**
 * Calculates variance of a sorted number array.
 * High variance indicates unreliable measurements (CPU throttling).
 */
function calculateVariance(sorted: number[]): number {
  if (sorted.length < 2) return 0
  const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length
  const squaredDiffs = sorted.map((v) => Math.pow(v - mean, 2))
  return squaredDiffs.reduce((a, b) => a + b, 0) / sorted.length
}

/**
 * Interprets an INP value into a human-readable rating.
 */
export function getINPRating(inp: number): "good" | "needs-improvement" | "poor" {
  if (inp <= INP_GOOD_THRESHOLD) return "good"
  if (inp <= INP_NEEDS_IMPROVEMENT) return "needs-improvement"
  return "poor"
}
