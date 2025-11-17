/**
 * Pinterest Login Automation
 *
 * Tier 2: Big Social - Surprisingly high SEO ranking
 * Often appears on Page 1 of Google searches for names
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToPinterest() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Pinterest login
    await page.goto("https://www.pinterest.com/login/");

    // Wait for email input
    await page.waitForSelector('input[id="email"]', { timeout: 10000 });

    const email = process.env.PINTEREST_EMAIL || "";
    const password = process.env.PINTEREST_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[id="email"]', email);

      // Fill in password
      await page.waitForSelector('input[id="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[id="password"]', password);

        // Click login button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.pinterest.com/" ||
                       (currentUrl.includes("pinterest.com") && !currentUrl.includes("/login"));

    await session.prove("pinterest-login", [{
      service: "pinterest",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 2 - Big Social",
      importance: "High SEO ranking, often appears on Page 1 of Google searches"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Pinterest",
      message: isLoggedIn ? "Successfully logged into Pinterest" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Pinterest login automation error:", error);
    throw error;
  }
}

loginToPinterest().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
