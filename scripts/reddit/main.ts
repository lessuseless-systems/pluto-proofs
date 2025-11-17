/**
 * Reddit Login Automation
 *
 * Tier 2: Big Social - Permanent record of specialized knowledge
 * Increasingly important for community reputation and expertise
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToReddit() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Reddit login
    await page.goto("https://www.reddit.com/login/");

    // Wait for username input
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    const username = process.env.REDDIT_USERNAME || "";
    const password = process.env.REDDIT_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[name="username"]', username);

      // Fill in password
      await page.waitForSelector('input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"]', password);

        // Click login button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("reddit.com") && !currentUrl.includes("/login");

    await session.prove("reddit-login", [{
      service: "reddit",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 2 - Big Social",
      importance: "Permanent record of specialized knowledge, community reputation"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Reddit",
      message: isLoggedIn ? "Successfully logged into Reddit" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Reddit login automation error:", error);
    throw error;
  }
}

loginToReddit().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
