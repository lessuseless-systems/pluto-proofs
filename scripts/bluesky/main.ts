/**
 * Bluesky
 *
 * Tier 6: Web3 & Decentralized - The new decentralized Twitter alternative
 * AT Protocol-based social network with portable identity
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToBluesky() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Bluesky
    await page.goto("https://bsky.app/");

    // Click Sign In
    await page.waitForSelector('button:has-text("Sign in"), a:has-text("Sign in")', { timeout: 10000 });
    await page.click('button:has-text("Sign in"), a:has-text("Sign in")');

    // Wait for login form
    await page.waitForSelector('input[type="text"], input[placeholder*="handle"]', { timeout: 10000 });

    const handle = process.env.BLUESKY_HANDLE || "";
    const password = process.env.BLUESKY_PASSWORD || "";

    if (handle) {
      // Fill in handle (username.bsky.social format)
      await page.fill('input[type="text"], input[placeholder*="handle"]', handle);

      // Fill in password
      await page.waitForSelector('input[type="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"], button:has-text("Sign in")');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("bsky.app") && !currentUrl.includes("signin");

    await session.prove("bluesky-login", [{
      service: "bluesky",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "handle_password",
      tier: "Tier 6 - Web3 & Decentralized",
      importance: "Decentralized Twitter alternative, AT Protocol",
      handleFormat: "username.bsky.social (or custom domain)",
      portability: "Your identity is portable across AT Protocol apps"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Bluesky",
      message: isLoggedIn ? "Successfully logged into Bluesky" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Bluesky login automation error:", error);
    throw error;
  }
}

loginToBluesky().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
