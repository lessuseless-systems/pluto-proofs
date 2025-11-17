/**
 * X (Twitter) Login Automation
 *
 * Tier 1: Identity Anchor - Widely used for authentication in crypto/tech/media
 * Critical for Web3 projects, NFT platforms, and tech community identity
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToTwitter() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to X/Twitter login
    await page.goto("https://twitter.com/i/flow/login");

    // Wait for username/email/phone input
    await page.waitForSelector('input[autocomplete="username"]', { timeout: 10000 });

    const username = process.env.TWITTER_USERNAME || "";
    const password = process.env.TWITTER_PASSWORD || "";

    if (username) {
      // Fill in username/email/phone
      await page.fill('input[autocomplete="username"]', username);

      // Click Next button
      await page.click('div[role="button"]:has-text("Next")');

      // Wait for password input
      await page.waitForSelector('input[name="password"], input[type="password"]', { timeout: 10000 });

      if (password) {
        await page.fill('input[name="password"], input[type="password"]', password);

        // Click Log in button
        await page.click('div[role="button"]:has-text("Log in"), button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("twitter.com/home") ||
                       currentUrl.includes("x.com/home") ||
                       (currentUrl.includes("twitter.com") && !currentUrl.includes("/login"));

    await session.prove("twitter-login", [{
      service: "twitter",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      ssoUsage: ["Web3 platforms", "NFT marketplaces", "Crypto projects", "Tech tools"],
      importance: "Critical for crypto/tech/media authentication"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "X (Twitter)",
      message: isLoggedIn ? "Successfully logged into X/Twitter" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Twitter login automation error:", error);
    throw error;
  }
}

loginToTwitter().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
