/**
 * Hacker News Login Automation
 *
 * Tier 3: Developer & Tech Identity - High-value distinct identity
 * Requires email registration, critical for tech community credibility
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToHackerNews() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Hacker News login
    await page.goto("https://news.ycombinator.com/login");

    // Wait for username input
    await page.waitForSelector('input[name="acct"]', { timeout: 10000 });

    const username = process.env.HACKERNEWS_USERNAME || "";
    const password = process.env.HACKERNEWS_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[name="acct"]', username);

      // Fill in password
      await page.waitForSelector('input[name="pw"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="pw"]', password);

        // Click login button
        await page.click('input[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 10000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://news.ycombinator.com/" ||
                       (currentUrl.includes("news.ycombinator.com") && !currentUrl.includes("/login"));

    // Check if user link is present (indicates logged in)
    let userPresent = false;
    try {
      userPresent = await page.locator('a[href*="user?id="]').isVisible({ timeout: 2000 });
    } catch {
      // User link not found
    }

    await session.prove("hackernews-login", [{
      service: "hackernews",
      timestamp: new Date().toISOString(),
      success: isLoggedIn && userPresent,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "High-value identity in tech community, hard to register"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Hacker News",
      message: isLoggedIn ? "Successfully logged into Hacker News" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Hacker News login automation error:", error);
    throw error;
  }
}

loginToHackerNews().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
