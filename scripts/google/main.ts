/**
 * Google / Gmail Login Automation
 *
 * Tier 1: Identity Anchor - The absolute baseline for the web
 * Used as SSO across thousands of services
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToGoogle() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Google login
    await page.goto("https://accounts.google.com/");

    // Wait for email input
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });

    // Check if user credentials are provided via environment or Pluto secrets
    const email = process.env.GOOGLE_EMAIL || "";
    const password = process.env.GOOGLE_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"]', email);
      await page.click('button:has-text("Next"), #identifierNext');

      // Wait for password input
      await page.waitForSelector('input[type="password"]', { timeout: 10000 });

      if (password) {
        // Fill in password
        await page.fill('input[type="password"]', password);
        await page.click('button:has-text("Next"), #passwordNext');

        // Wait for login to complete
        await page.waitForURL(/myaccount\.google\.com|mail\.google\.com/, { timeout: 30000 });
      }
    }

    // Prove successful login
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("myaccount.google.com") ||
                       currentUrl.includes("mail.google.com") ||
                       currentUrl.includes("accounts.google.com/ManageAccount");

    await session.prove("google-login", [{
      service: "google",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Google",
      message: isLoggedIn ? "Successfully logged into Google" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Google login automation error:", error);
    throw error;
  }
}

// Execute if run directly
loginToGoogle().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
