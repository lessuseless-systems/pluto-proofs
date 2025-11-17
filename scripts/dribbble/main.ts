/**
 * Dribbble Login Automation
 *
 * Tier 4: Creative & Portfolio - For UI/UX and graphic designers
 * Premium design community and portfolio platform
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToDribbble() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Dribbble login
    await page.goto("https://dribbble.com/session/new");

    // Wait for username/email input
    await page.waitForSelector('input[name="login"]', { timeout: 10000 });

    const username = process.env.DRIBBBLE_USERNAME || "";
    const password = process.env.DRIBBBLE_PASSWORD || "";

    if (username) {
      // Fill in username/email
      await page.fill('input[name="login"]', username);

      // Fill in password
      await page.waitForSelector('input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"], input[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://dribbble.com/" ||
                       (currentUrl.includes("dribbble.com") && !currentUrl.includes("/session/new"));

    await session.prove("dribbble-login", [{
      service: "dribbble",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Premium platform for UI/UX and graphic designers"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Dribbble",
      message: isLoggedIn ? "Successfully logged into Dribbble" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Dribbble login automation error:", error);
    throw error;
  }
}

loginToDribbble().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
