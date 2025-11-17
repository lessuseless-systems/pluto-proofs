/**
 * Microsoft (Outlook/Live) Login Automation
 *
 * Tier 1: Identity Anchor - Critical for enterprise and Xbox ecosystems
 * Powers Office 365, Azure, Xbox Live, and thousands of enterprise apps
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToMicrosoft() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Microsoft login
    await page.goto("https://login.microsoftonline.com/");

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="loginfmt"]', { timeout: 10000 });

    const email = process.env.MICROSOFT_EMAIL || "";
    const password = process.env.MICROSOFT_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="loginfmt"]', email);
      await page.click('input[type="submit"], button[type="submit"]');

      // Wait for password input
      await page.waitForSelector('input[type="password"], input[name="passwd"]', { timeout: 10000 });

      if (password) {
        // Fill in password
        await page.fill('input[type="password"], input[name="passwd"]', password);
        await page.click('input[type="submit"], button[type="submit"]');

        // Handle "Stay signed in?" prompt if it appears
        try {
          await page.waitForSelector('input[type="submit"]', { timeout: 5000 });
          await page.click('input[type="submit"]:has-text("Yes"), input[type="submit"]:has-text("No")');
        } catch {
          // Prompt may not appear, continue
        }
      }
    }

    // Prove successful login
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("office.com") ||
                       currentUrl.includes("outlook.com") ||
                       currentUrl.includes("account.microsoft.com");

    await session.prove("microsoft-login", [{
      service: "microsoft",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      platforms: ["Office365", "Azure", "XboxLive", "Outlook"]
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Microsoft",
      message: isLoggedIn ? "Successfully logged into Microsoft" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Microsoft login automation error:", error);
    throw error;
  }
}

loginToMicrosoft().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
