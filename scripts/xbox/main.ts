/**
 * Xbox Live (Gamertag) Login Automation
 *
 * Tier 5: Gaming & Streaming - The identity across Microsoft gaming
 * Gamertag is your primary gaming identity in Xbox ecosystem
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToXbox() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Xbox login (uses Microsoft account)
    await page.goto("https://www.xbox.com/");

    // Click Sign In
    await page.waitForSelector('a[href*="login"], button:has-text("Sign in")', { timeout: 10000 });
    await page.click('a[href*="login"], button:has-text("Sign in")');

    // Xbox uses Microsoft authentication
    await page.waitForSelector('input[type="email"], input[name="loginfmt"]', { timeout: 10000 });

    const email = process.env.XBOX_EMAIL || process.env.MICROSOFT_EMAIL || "";
    const password = process.env.XBOX_PASSWORD || process.env.MICROSOFT_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="loginfmt"]', email);
      await page.click('input[type="submit"], button[type="submit"]');

      // Wait for password input
      await page.waitForSelector('input[type="password"], input[name="passwd"]', { timeout: 10000 });

      if (password) {
        await page.fill('input[type="password"], input[name="passwd"]', password);
        await page.click('input[type="submit"], button[type="submit"]');

        // Handle "Stay signed in?" prompt if it appears
        try {
          await page.waitForSelector('input[type="submit"]', { timeout: 5000 });
          await page.click('input[type="submit"]:has-text("Yes"), input[type="submit"]:has-text("No")');
        } catch {
          // Prompt may not appear
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("xbox.com") && !currentUrl.includes("login");

    await session.prove("xbox-login", [{
      service: "xbox",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "microsoft_account",
      tier: "Tier 5 - Gaming & Streaming",
      importance: "Primary gaming identity in Xbox/Microsoft gaming ecosystem",
      note: "Gamertag is distinct from Microsoft account username"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Xbox Live",
      message: isLoggedIn ? "Successfully logged into Xbox" : "Login flow initiated (uses Microsoft account)"
    };

  } catch (error) {
    console.error("Xbox login automation error:", error);
    throw error;
  }
}

loginToXbox().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
