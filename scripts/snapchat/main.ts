/**
 * Snapchat Login Automation
 *
 * Tier 2: Big Social - Important for younger demographics
 * Critical username for Gen Z and younger millennial audience
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToSnapchat() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Snapchat Web (limited functionality)
    await page.goto("https://accounts.snapchat.com/");

    // Wait for username input
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    const username = process.env.SNAPCHAT_USERNAME || "";
    const password = process.env.SNAPCHAT_PASSWORD || "";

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
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("snapchat.com/account") ||
                       currentUrl.includes("web.snapchat.com");

    await session.prove("snapchat-login", [{
      service: "snapchat",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 2 - Big Social",
      importance: "Important for younger demographics (Gen Z)",
      note: "Full functionality requires mobile app"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Snapchat",
      message: isLoggedIn ? "Successfully logged into Snapchat Web" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Snapchat login automation error:", error);
    throw error;
  }
}

loginToSnapchat().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
