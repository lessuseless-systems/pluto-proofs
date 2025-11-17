/**
 * Facebook (Meta) Login Automation
 *
 * Tier 1: Identity Anchor - Primary SSO for thousands of consumer apps
 * Powers Instagram, WhatsApp, Oculus/Meta Quest, and countless third-party apps
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToFacebook() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Facebook login
    await page.goto("https://www.facebook.com/login");

    // Wait for email input
    await page.waitForSelector('input[name="email"], input#email', { timeout: 10000 });

    const email = process.env.FACEBOOK_EMAIL || "";
    const password = process.env.FACEBOOK_PASSWORD || "";

    if (email) {
      // Fill in email/phone
      await page.fill('input[name="email"], input#email', email);

      // Fill in password
      await page.waitForSelector('input[name="pass"], input#pass', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="pass"], input#pass', password);

        // Click login button
        await page.click('button[name="login"], button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = (currentUrl === "https://www.facebook.com/" ||
                        currentUrl.includes("facebook.com")) &&
                       !currentUrl.includes("/login");

    await session.prove("facebook-login", [{
      service: "facebook",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      relatedPlatforms: ["Instagram", "WhatsApp", "Messenger", "Oculus"],
      ssoNote: "Used as authentication for thousands of third-party apps"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Facebook",
      message: isLoggedIn ? "Successfully logged into Facebook" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Facebook login automation error:", error);
    throw error;
  }
}

loginToFacebook().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
