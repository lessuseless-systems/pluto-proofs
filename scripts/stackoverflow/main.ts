/**
 * Stack Overflow Login Automation
 *
 * Tier 3: Developer & Tech Identity - The reputation system for knowledge
 * Critical for developer credibility and technical expertise
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToStackOverflow() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Stack Overflow login
    await page.goto("https://stackoverflow.com/users/login");

    // Wait for login options
    await page.waitForSelector('button.s-btn__google, a[href*="google"]', { timeout: 10000 });

    // Stack Overflow supports multiple login methods
    // For this example, we'll use email/password (if available)
    const useEmailLogin = await page.locator('a:has-text("login with email")').isVisible({ timeout: 2000 }).catch(() => false);

    if (useEmailLogin) {
      await page.click('a:has-text("login with email")');

      const email = process.env.STACKOVERFLOW_EMAIL || "";
      const password = process.env.STACKOVERFLOW_PASSWORD || "";

      if (email) {
        await page.waitForSelector('input[name="email"]', { timeout: 5000 });
        await page.fill('input[name="email"]', email);

        if (password) {
          await page.fill('input[name="password"]', password);
          await page.click('button[type="submit"]');
          await page.waitForLoadState('networkidle', { timeout: 15000 });
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("stackoverflow.com") && !currentUrl.includes("/users/login");

    await session.prove("stackoverflow-login", [{
      service: "stackoverflow",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Reputation system for technical knowledge and expertise"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Stack Overflow",
      message: isLoggedIn ? "Successfully logged into Stack Overflow" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Stack Overflow login automation error:", error);
    throw error;
  }
}

loginToStackOverflow().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
