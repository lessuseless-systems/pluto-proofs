/**
 * TikTok Login Automation
 *
 * Tier 2: Big Social - Current driver of viral relevance
 * Critical for younger demographics and content creators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToTikTok() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to TikTok login
    await page.goto("https://www.tiktok.com/login");

    // Wait for login options to appear
    await page.waitForSelector('a[href*="phone-or-email"]', { timeout: 10000 });

    // Click "Use phone / email / username"
    await page.click('a[href*="phone-or-email"]');

    // Wait for login method selection
    await page.waitForSelector('a:has-text("Log in with email or username")', { timeout: 5000 });
    await page.click('a:has-text("Log in with email or username")');

    const username = process.env.TIKTOK_USERNAME || "";
    const password = process.env.TIKTOK_PASSWORD || "";

    if (username) {
      // Wait for input fields
      await page.waitForSelector('input[name="username"]', { timeout: 5000 });

      // Fill in username/email
      await page.fill('input[name="username"]', username);

      if (password) {
        // Fill in password
        await page.fill('input[type="password"]', password);

        // Click login button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.tiktok.com/" ||
                       currentUrl.includes("tiktok.com/foryou");

    await session.prove("tiktok-login", [{
      service: "tiktok",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 2 - Big Social",
      importance: "Current driver of viral relevance"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "TikTok",
      message: isLoggedIn ? "Successfully logged into TikTok" : "Login flow initiated"
    };

  } catch (error) {
    console.error("TikTok login automation error:", error);
    throw error;
  }
}

loginToTikTok().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
