/**
 * Steam Login Automation
 *
 * Tier 5: Gaming & Streaming - The largest PC gaming platform
 * Critical for securing Custom URL and gaming identity
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToSteam() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Steam login
    await page.goto("https://store.steampowered.com/login/");

    // Wait for username input
    await page.waitForSelector('input[type="text"], input.newlogindialog_TextInput', { timeout: 10000 });

    const username = process.env.STEAM_USERNAME || "";
    const password = process.env.STEAM_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[type="text"], input.newlogindialog_TextInput', username);

      // Fill in password
      await page.waitForSelector('input[type="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"]');

        // Wait for navigation or Steam Guard (2FA)
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();

    await session.prove("steam-login", [{
      service: "steam",
      timestamp: new Date().toISOString(),
      success: false, // Steam typically requires 2FA
      url: currentUrl,
      method: "username_password",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "Largest PC gaming platform, secure Custom URL",
      note: "Steam Guard (2FA) typically required for full authentication"
    }]);

    await browser.close();

    return {
      success: false,
      service: "Steam",
      message: "Login flow initiated (Steam Guard 2FA typically required)"
    };

  } catch (error) {
    console.error("Steam login automation error:", error);
    throw error;
  }
}

loginToSteam().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
