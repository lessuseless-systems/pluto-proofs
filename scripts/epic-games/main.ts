/**
 * Epic Games Login Automation
 *
 * Tier 5: Gaming & Streaming - For Fortnite and Unreal Engine developers
 * Critical for Fortnite players and game developers
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToEpicGames() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Epic Games login
    await page.goto("https://www.epicgames.com/id/login");

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });

    const email = process.env.EPIC_EMAIL || "";
    const password = process.env.EPIC_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="email"]', email);

      // Fill in password
      await page.waitForSelector('input[type="password"], input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"], input[name="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"], button:has-text("Sign In")');

        // Wait for navigation or 2FA
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("epicgames.com") && !currentUrl.includes("/login");

    await session.prove("epic-games-login", [{
      service: "epic-games",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "Essential for Fortnite and Unreal Engine developers",
      platforms: ["Fortnite", "Epic Games Store", "Unreal Engine"]
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Epic Games",
      message: isLoggedIn ? "Successfully logged into Epic Games" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Epic Games login automation error:", error);
    throw error;
  }
}

loginToEpicGames().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
