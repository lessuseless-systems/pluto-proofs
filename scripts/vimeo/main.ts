/**
 * Vimeo Login Automation
 *
 * Tier 4: Creative & Portfolio - The "pro" alternative to YouTube
 * Implies higher quality video content and professional creators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToVimeo() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Vimeo login
    await page.goto("https://vimeo.com/log_in");

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });

    const email = process.env.VIMEO_EMAIL || "";
    const password = process.env.VIMEO_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="email"]', email);

      // Fill in password
      await page.waitForSelector('input[type="password"], input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"], input[name="password"]', password);

        // Click log in button
        await page.click('button[type="submit"], input[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://vimeo.com/" ||
                       (currentUrl.includes("vimeo.com") && !currentUrl.includes("/log_in"));

    await session.prove("vimeo-login", [{
      service: "vimeo",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Professional video platform, implies higher quality content"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Vimeo",
      message: isLoggedIn ? "Successfully logged into Vimeo" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Vimeo login automation error:", error);
    throw error;
  }
}

loginToVimeo().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
