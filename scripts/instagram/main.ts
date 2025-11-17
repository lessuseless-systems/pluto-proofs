/**
 * Instagram Login Automation
 *
 * Tier 2: Big Social - The default visual portfolio
 * High impersonation risk, essential for personal branding
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToInstagram() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Instagram login
    await page.goto("https://www.instagram.com/accounts/login/");

    // Wait for username input
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    const username = process.env.INSTAGRAM_USERNAME || "";
    const password = process.env.INSTAGRAM_PASSWORD || "";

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

        // Handle "Save Your Login Info" prompt if it appears
        try {
          await page.waitForSelector('button:has-text("Not Now")', { timeout: 3000 });
          await page.click('button:has-text("Not Now")');
        } catch {
          // Prompt may not appear
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.instagram.com/" ||
                       (currentUrl.includes("instagram.com") && !currentUrl.includes("/accounts/login"));

    await session.prove("instagram-login", [{
      service: "instagram",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 2 - Big Social",
      importance: "Default visual portfolio, high impersonation risk"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Instagram",
      message: isLoggedIn ? "Successfully logged into Instagram" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Instagram login automation error:", error);
    throw error;
  }
}

loginToInstagram().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
