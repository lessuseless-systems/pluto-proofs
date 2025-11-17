/**
 * Behance (Adobe) Login Automation
 *
 * Tier 4: Creative & Portfolio - The standard for design portfolios
 * Essential for designers and creative professionals
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToBehance() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Behance
    await page.goto("https://www.behance.net/");

    // Click Sign In
    await page.waitForSelector('a[href*="login"], a:has-text("Sign In")', { timeout: 10000 });
    await page.click('a[href*="login"], a:has-text("Sign In")');

    // Behance uses Adobe ID login
    await page.waitForSelector('input[type="email"], input#EmailPage-EmailField', { timeout: 10000 });

    const email = process.env.BEHANCE_EMAIL || process.env.ADOBE_EMAIL || "";
    const password = process.env.BEHANCE_PASSWORD || process.env.ADOBE_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input#EmailPage-EmailField', email);

      // Click Continue
      await page.click('button[type="submit"], button:has-text("Continue")');

      // Wait for password field
      await page.waitForSelector('input[type="password"]', { timeout: 10000 });

      if (password) {
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"], button:has-text("Continue")');
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("behance.net") && !currentUrl.includes("login");

    await session.prove("behance-login", [{
      service: "behance",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "adobe_id",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Standard for design portfolios",
      platform: "Adobe Creative Cloud ecosystem"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Behance",
      message: isLoggedIn ? "Successfully logged into Behance" : "Login flow initiated (uses Adobe ID)"
    };

  } catch (error) {
    console.error("Behance login automation error:", error);
    throw error;
  }
}

loginToBehance().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
