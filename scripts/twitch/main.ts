/**
 * Twitch Login Automation
 *
 * Tier 5: Gaming & Streaming - The primary live-streaming identity
 * Essential for streamers and gaming content creators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToTwitch() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Twitch login
    await page.goto("https://www.twitch.tv/login");

    // Wait for username input
    await page.waitForSelector('input[type="text"], input[autocomplete="username"]', { timeout: 10000 });

    const username = process.env.TWITCH_USERNAME || "";
    const password = process.env.TWITCH_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[type="text"], input[autocomplete="username"]', username);

      // Fill in password
      await page.waitForSelector('input[type="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"]', password);

        // Click log in button
        await page.click('button[type="submit"], button:has-text("Log In")');

        // Wait for navigation or 2FA
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.twitch.tv/" ||
                       (currentUrl.includes("twitch.tv") && !currentUrl.includes("/login"));

    await session.prove("twitch-login", [{
      service: "twitch",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "Primary live-streaming identity for gamers and content creators"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Twitch",
      message: isLoggedIn ? "Successfully logged into Twitch" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Twitch login automation error:", error);
    throw error;
  }
}

loginToTwitch().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
