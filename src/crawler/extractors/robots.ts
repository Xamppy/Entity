import type { AIBotCompliance, AIBotName } from "@/types"

// ============================================
// robots.txt Parser for AI Bots
// ============================================
// Checks if AI crawlers are allowed or blocked.
// In 2026, blocking AI bots means your content won't
// be indexed by AI engines = zero AI visibility.

const AI_BOTS: Array<{ name: AIBotName; pattern: RegExp }> = [
  { name: "GPTBot", pattern: /GPTBot/i },
  { name: "OAI-SearchBot", pattern: /OAI-SearchBot/i },
  { name: "ClaudeBot", pattern: /ClaudeBot/i },
  { name: "Anthropic-AI", pattern: /anthropic-ai/i },
  { name: "Google-Extended", pattern: /Google-Extended/i },
  { name: "PerplexityBot", pattern: /PerplexityBot/i },
  { name: "Applebot-Extended", pattern: /Applebot-Extended/i },
]

type RobotsRule = {
  userAgent: string
  disallow: string[]
  allow: string[]
}

/**
 * Fetches and parses robots.txt to check AI bot compliance.
 *
 * @param baseUrl - The site's base URL
 * @returns Compliance status for each known AI bot
 */
export async function parseRobotsTxt(baseUrl: string): Promise<AIBotCompliance> {
  const robotsUrl = new URL("/robots.txt", baseUrl).href

  // Default: all bots allowed (no robots.txt = open access)
  const defaultCompliance = Object.fromEntries(
    AI_BOTS.map((b) => [b.name, true])
  ) as AIBotCompliance

  try {
    const response = await fetch(robotsUrl, {
      signal: AbortSignal.timeout(10_000),
      headers: {
        "User-Agent": "EntityBot/1.0 (+https://entity.app/bot)",
      },
    })

    if (!response.ok) {
      // No robots.txt or error = all bots assumed allowed
      return defaultCompliance
    }

    const content = await response.text()
    const rules = parseRobotsContent(content)

    return checkAIBotCompliance(rules)
  } catch {
    // Network error = assume allowed (conservative approach)
    return defaultCompliance
  }
}

/**
 * Parses the raw robots.txt content into structured rules.
 */
function parseRobotsContent(content: string): RobotsRule[] {
  const rules: RobotsRule[] = []
  let currentRule: RobotsRule | null = null

  const lines = content.split("\n")

  for (const rawLine of lines) {
    const line = rawLine.trim()

    // Skip comments and empty lines
    if (line.startsWith("#") || line === "") continue

    // Remove inline comments
    const cleanLine = line.split("#")[0]!.trim()

    const colonIndex = cleanLine.indexOf(":")
    if (colonIndex === -1) continue

    const directive = cleanLine.substring(0, colonIndex).trim().toLowerCase()
    const value = cleanLine.substring(colonIndex + 1).trim()

    if (directive === "user-agent") {
      currentRule = { userAgent: value, disallow: [], allow: [] }
      rules.push(currentRule)
    } else if (currentRule) {
      if (directive === "disallow" && value) {
        currentRule.disallow.push(value)
      } else if (directive === "allow" && value) {
        currentRule.allow.push(value)
      }
    }
  }

  return rules
}

/**
 * Checks each AI bot against the parsed robots.txt rules.
 *
 * Logic:
 * 1. Check for bot-specific rules first
 * 2. Fall back to wildcard (*) rules
 * 3. If no rules match, bot is allowed
 */
function checkAIBotCompliance(rules: RobotsRule[]): AIBotCompliance {
  const compliance = {} as AIBotCompliance

  for (const bot of AI_BOTS) {
    // Find bot-specific rules
    const botRule = rules.find((r) => bot.pattern.test(r.userAgent))

    // Find wildcard rules
    const wildcardRule = rules.find((r) => r.userAgent === "*")

    // Bot-specific rules take priority
    const applicableRule = botRule ?? wildcardRule

    if (!applicableRule) {
      // No rules = allowed
      compliance[bot.name] = true
      continue
    }

    // Check if root path "/" is disallowed
    const isBlocked = applicableRule.disallow.some(
      (d) => d === "/" || d === "/*"
    )

    // Check if there's an explicit allow that overrides
    const isExplicitlyAllowed = applicableRule.allow.some(
      (a) => a === "/" || a === "/*"
    )

    compliance[bot.name] = isExplicitlyAllowed || !isBlocked
  }

  return compliance
}
