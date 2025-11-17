/**
 * LinkedIn Login Automation
 *
 * Tier 1: Identity Anchor - The primary identity layer for the professional world
 * Essential for career networking, B2B SaaS authentication, and professional verification
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToLinkedIn() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to LinkedIn login
    await page.goto("https://www.linkedin.com/login");

    // Wait for email input
    await page.waitForSelector('input[name="session_key"], input#username', { timeout: 10000 });

    const email = process.env.LINKEDIN_EMAIL || "";
    const password = process.env.LINKEDIN_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[name="session_key"], input#username', email);

      // Fill in password
      await page.waitForSelector('input[name="session_password"], input#password', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="session_password"], input#password', password);

        // Click sign in button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });

        // Handle potential security verification
        try {
          const verificationPresent = await page.locator('h1:has-text("Verify")').isVisible({ timeout: 3000 });
          if (verificationPresent) {
            console.log("Security verification required");
          }
        } catch {
          // No verification prompt
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("linkedin.com/feed") ||
                       currentUrl.includes("linkedin.com/in/") ||
                       (currentUrl.includes("linkedin.com") && !currentUrl.includes("/login"));

    await session.prove("linkedin-login", [{
      service: "linkedin",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      useCases: ["Professional networking", "B2B authentication", "Recruitment platforms"],
      importance: "Primary professional identity verification"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "LinkedIn",
      message: isLoggedIn ? "Successfully logged into LinkedIn" : "Login flow initiated (verification may be required)"
    };

  } catch (error) {
    console.error("LinkedIn login automation error:", error);
    throw error;
  }
}

loginToLinkedIn().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
