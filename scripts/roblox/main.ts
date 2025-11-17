/**
 * Roblox Login Automation
 *
 * Tier 5: Gaming & Streaming - Massive social ecosystem
 * Critical if targeting younger demographics (Gen Z and Gen Alpha)
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToRoblox() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Roblox login
    await page.goto("https://www.roblox.com/login");

    // Wait for username input
    await page.waitForSelector('input[type="text"], input#login-username', { timeout: 10000 });

    const username = process.env.ROBLOX_USERNAME || "";
    const password = process.env.ROBLOX_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[type="text"], input#login-username', username);

      // Fill in password
      await page.waitForSelector('input[type="password"], input#login-password', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"], input#login-password', password);

        // Click login button
        await page.click('button[type="submit"], button#login-button');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.roblox.com/home" ||
                       (currentUrl.includes("roblox.com") && !currentUrl.includes("/login"));

    await session.prove("roblox-login", [{
      service: "roblox",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "Massive social gaming ecosystem for younger demographics",
      targetAudience: "Gen Z and Gen Alpha"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Roblox",
      message: isLoggedIn ? "Successfully logged into Roblox" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Roblox login automation error:", error);
    throw error;
  }
}

loginToRoblox().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
