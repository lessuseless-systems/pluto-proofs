/**
 * Discord Login Automation
 *
 * Tier 2: Big Social - Unique usernames (formerly discriminators)
 * Essential for gaming, tech communities, and Web3 projects
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToDiscord() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Discord login
    await page.goto("https://discord.com/login");

    // Wait for email input
    await page.waitForSelector('input[name="email"]', { timeout: 10000 });

    const email = process.env.DISCORD_EMAIL || "";
    const password = process.env.DISCORD_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[name="email"]', email);

      // Fill in password
      await page.waitForSelector('input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"]', password);

        // Click login button
        await page.click('button[type="submit"]');

        // Wait for navigation or 2FA
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("discord.com/channels") ||
                       currentUrl.includes("discord.com/app");

    await session.prove("discord-login", [{
      service: "discord",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 2 - Big Social",
      importance: "Essential for gaming, tech communities, Web3 projects",
      usernameSystem: "Unique usernames (no discriminators)"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Discord",
      message: isLoggedIn ? "Successfully logged into Discord" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Discord login automation error:", error);
    throw error;
  }
}

loginToDiscord().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
