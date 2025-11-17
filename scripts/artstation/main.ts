/**
 * ArtStation Login Automation
 *
 * Tier 4: Creative & Portfolio - The standard for 3D, game art, and concept artists
 * Essential for game developers, 3D artists, and digital illustrators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToArtStation() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to ArtStation
    await page.goto("https://www.artstation.com/");

    // Click Sign In
    await page.waitForSelector('a[href*="login"], a:has-text("Sign In")', { timeout: 10000 });
    await page.click('a[href*="login"], a:has-text("Sign In")');

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });

    const email = process.env.ARTSTATION_EMAIL || "";
    const password = process.env.ARTSTATION_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="email"]', email);

      // Fill in password
      await page.waitForSelector('input[type="password"], input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"], input[name="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"], input[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.artstation.com/" ||
                       (currentUrl.includes("artstation.com") && !currentUrl.includes("/login"));

    await session.prove("artstation-login", [{
      service: "artstation",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Standard for 3D, game art, and concept artists"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "ArtStation",
      message: isLoggedIn ? "Successfully logged into ArtStation" : "Login flow initiated"
    };

  } catch (error) {
    console.error("ArtStation login automation error:", error);
    throw error;
  }
}

loginToArtStation().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
