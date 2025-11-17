/**
 * Dev.to Login Automation
 *
 * Tier 3: Developer & Tech Identity - Popular blogging platform for developers
 * Essential for developer content creators and technical writers
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToDevTo() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Dev.to login
    await page.goto("https://dev.to/enter");

    // Wait for login options (Dev.to uses social login primarily)
    await page.waitForSelector('a[href*="github"], a[href*="twitter"]', { timeout: 10000 });

    // Dev.to primarily uses social authentication
    // Check if email login is available
    const emailLoginAvailable = await page.locator('a:has-text("Email")').isVisible({ timeout: 2000 }).catch(() => false);

    if (emailLoginAvailable) {
      await page.click('a:has-text("Email")');

      const email = process.env.DEVTO_EMAIL || "";
      const password = process.env.DEVTO_PASSWORD || "";

      if (email) {
        await page.waitForSelector('input[type="email"]', { timeout: 5000 });
        await page.fill('input[type="email"]', email);

        if (password) {
          await page.fill('input[type="password"]', password);
          await page.click('button[type="submit"]');
          await page.waitForLoadState('networkidle', { timeout: 15000 });
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://dev.to/" ||
                       (currentUrl.includes("dev.to") && !currentUrl.includes("/enter"));

    await session.prove("devto-login", [{
      service: "devto",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "social_login_or_email",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Popular blogging platform for developers and technical writers",
      note: "Primarily uses GitHub/Twitter social login"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Dev.to",
      message: isLoggedIn ? "Successfully logged into Dev.to" : "Login flow initiated (typically uses GitHub/Twitter)"
    };

  } catch (error) {
    console.error("Dev.to login automation error:", error);
    throw error;
  }
}

loginToDevTo().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
