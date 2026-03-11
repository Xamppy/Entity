import { chromium, type Browser, type Page } from "playwright"
import { extractSchemaOrg } from "./extractors/schema"
import { measureINP } from "./extractors/performance"
import { parseRobotsTxt } from "./extractors/robots"
import { extractHeadings, extractContentMetrics, extractMeta } from "./extractors/content"
import type { PageCrawlData } from "@/types"

// ============================================
// Playwright Browser Setup & Page Crawler
// ============================================
//
// Docker Configuration Requirements:
// - Minimum 1GB RAM for the container (prevents false INP positives)
// - Use --ipc=host flag to prevent Chromium shared memory issues
// - The official Playwright Docker image includes all browser deps
//
// docker run --ipc=host -m 1g mcr.microsoft.com/playwright:v1.51.0-noble
//

let browser: Browser | null = null

/**
 * Gets or creates a shared browser instance.
 * Uses Chromium in headless mode optimized for Docker containers.
 */
export async function getBrowser(): Promise<Browser> {
  if (browser && browser.isConnected()) {
    return browser
  }

  browser = await chromium.launch({
    headless: true,
    args: [
      // Docker-friendly flags
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage", // Use /tmp instead of /dev/shm (limited in Docker)
      "--disable-gpu",
      "--disable-web-security",
      // Performance measurement: don't throttle
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
    ],
  })

  return browser
}

/**
 * Closes the shared browser instance.
 */
export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close()
    browser = null
  }
}

/**
 * Crawls a single page and extracts all data needed for AI analysis.
 *
 * This is the main entry point called by the Inngest audit workflow.
 * It orchestrates all extractors and returns a complete PageCrawlData.
 *
 * @param url - The URL to crawl
 * @returns Complete crawl data for AI analysis
 */
export async function crawlPage(url: string): Promise<PageCrawlData> {
  const browserInstance = await getBrowser()
  const context = await browserInstance.newContext({
    userAgent:
      "Mozilla/5.0 (compatible; EntityBot/1.0; +https://entity.app/bot)",
    viewport: { width: 1280, height: 720 },
    // Realistic browser settings for accurate INP measurement
    javaScriptEnabled: true,
    ignoreHTTPSErrors: true,
  })

  const page = await context.newPage()
  const startTime = Date.now()

  try {
    // Navigate and wait for network idle
    const response = await page.goto(url, {
      waitUntil: "networkidle",
      timeout: 30_000,
    })

    const httpStatus = response?.status() ?? 0
    const responseTimeMs = Date.now() - startTime
    const isHttps = url.startsWith("https://")

    // Wait for dynamic content to render
    await page.waitForTimeout(1000)

    // Run all extractors in parallel where possible
    const [meta, headings, content, schema, inpMetrics, aiBotCompliance] =
      await Promise.all([
        extractMeta(page),
        extractHeadings(page),
        extractContentMetrics(page),
        extractSchemaOrg(page),
        measureINP(page),
        parseRobotsTxt(url),
      ])

    // Check for sitemap
    const hasSitemap = await checkSitemap(url)

    return {
      url,
      ...meta,
      ...headings,
      ...content,
      schemaTypes: schema.schemaTypes,
      hasProfilePageSchema: schema.hasProfilePageSchema,
      hasAuthorSchema: schema.hasAuthorSchema,
      author: schema.author,
      aiBotCompliance,
      inpMetrics,
      httpStatus,
      responseTimeMs,
      isHttps,
      hasSitemap,
    }
  } finally {
    await page.close()
    await context.close()
  }
}

/**
 * Checks if the site has a sitemap.xml.
 */
async function checkSitemap(baseUrl: string): Promise<boolean> {
  try {
    const sitemapUrl = new URL("/sitemap.xml", baseUrl).href
    const response = await fetch(sitemapUrl, {
      method: "HEAD",
      signal: AbortSignal.timeout(5_000),
    })
    return response.ok
  } catch {
    return false
  }
}
