/**
 * Medium Login Automation
 *
 * Tier 4: Creative & Portfolio - For long-form writing and essays
 * Popular platform for thought leadership and content creators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToMedium() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Medium
    await page.goto("https://medium.com/");

    // Click Sign In
    await page.waitForSelector('a[href*="signin"], button:has-text("Sign in")', { timeout: 10000 });
    await page.click('a[href*="signin"], button:has-text("Sign in")');

    // Medium uses email-based passwordless or Google sign-in
    await page.waitForSelector('button:has-text("Sign in with Google"), input[type="email"]', { timeout: 10000 });

    // Check if email input is available
    const emailInputVisible = await page.locator('input[type="email"]').isVisible({ timeout: 2000 }).catch(() => false);

    if (emailInputVisible) {
      const email = process.env.MEDIUM_EMAIL || "";

      if (email) {
        await page.fill('input[type="email"]', email);
        await page.click('button[type="submit"]');

        // Medium typically sends a magic link to email
        await page.waitForLoadState('networkidle', { timeout: 10000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();

    await session.prove("medium-login", [{
      service: "medium",
      timestamp: new Date().toISOString(),
      success: false,
      url: currentUrl,
      method: "email_magic_link_or_google",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Popular platform for long-form writing and thought leadership",
      note: "Medium uses passwordless login (magic link) or Google sign-in"
    }]);

    await browser.close();

    return {
      success: false,
      service: "Medium",
      message: "Login flow initiated (Medium uses magic link or Google sign-in)"
    };

  } catch (error) {
    console.error("Medium login automation error:", error);
    throw error;
  }
}

loginToMedium().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
