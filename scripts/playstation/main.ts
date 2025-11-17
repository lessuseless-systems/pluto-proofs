/**
 * PlayStation Network (PSN) Login Automation
 *
 * Tier 5: Gaming & Streaming - PlayStation ecosystem identity
 * Notorious for not allowing name changes (historically)
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToPSN() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to PlayStation login
    await page.goto("https://www.playstation.com/");

    // Click Sign In
    await page.waitForSelector('a[href*="signin"], button:has-text("Sign In")', { timeout: 10000 });
    await page.click('a[href*="signin"], button:has-text("Sign In")');

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });

    const email = process.env.PSN_EMAIL || "";
    const password = process.env.PSN_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="email"]', email);

      // Click Next or Continue
      await page.click('button[type="submit"], button:has-text("Next")');

      // Wait for password input
      await page.waitForSelector('input[type="password"]', { timeout: 10000 });

      if (password) {
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"], button:has-text("Sign In")');
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("playstation.com") && !currentUrl.includes("signin");

    await session.prove("psn-login", [{
      service: "playstation",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "PlayStation ecosystem identity",
      warning: "Username changes historically difficult/impossible - choose carefully"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "PlayStation Network",
      message: isLoggedIn ? "Successfully logged into PSN" : "Login flow initiated"
    };

  } catch (error) {
    console.error("PlayStation login automation error:", error);
    throw error;
  }
}

loginToPSN().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
