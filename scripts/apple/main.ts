/**
 * Apple ID Login Automation
 *
 * Tier 1: Identity Anchor - Essential for mobile/creative ecosystem
 * Controls access to iCloud, App Store, Apple Music, and all Apple services
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToApple() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Apple ID login
    await page.goto("https://appleid.apple.com/");

    // Wait for Apple ID input
    await page.waitForSelector('input[type="text"]#account_name_text_field, input[id="account_name_text_field"]', { timeout: 10000 });

    const appleId = process.env.APPLE_ID || "";
    const password = process.env.APPLE_PASSWORD || "";

    if (appleId) {
      // Fill in Apple ID
      await page.fill('input[type="text"]#account_name_text_field, input[id="account_name_text_field"]', appleId);

      // Click continue/sign in button
      const continueButton = await page.locator('button[type="submit"], button:has-text("Continue")').first();
      await continueButton.click();

      // Wait for password input
      await page.waitForSelector('input[type="password"]', { timeout: 10000 });

      if (password) {
        // Fill in password
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"], button:has-text("Sign In")');

        // Note: 2FA verification would typically be required here
        // This automation captures the login flow up to 2FA
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("appleid.apple.com/account") ||
                       currentUrl.includes("icloud.com");

    await session.prove("apple-login", [{
      service: "apple",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "apple_id_password",
      note: "2FA typically required for full authentication",
      platforms: ["iCloud", "AppStore", "AppleMusic", "iMessage"]
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Apple ID",
      message: isLoggedIn ? "Successfully logged into Apple ID" : "Login flow initiated (2FA may be required)"
    };

  } catch (error) {
    console.error("Apple ID login automation error:", error);
    throw error;
  }
}

loginToApple().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
