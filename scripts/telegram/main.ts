/**
 * Telegram Login Automation
 *
 * Tier 2: Big Social - Crucial for messaging and crypto/tech communities
 * Essential username for Web3, crypto projects, and privacy-focused communities
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToTelegram() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Telegram Web
    await page.goto("https://web.telegram.org/");

    // Wait for phone number input
    await page.waitForSelector('input[type="tel"], input.input-field-input', { timeout: 10000 });

    const phoneNumber = process.env.TELEGRAM_PHONE || "";

    if (phoneNumber) {
      // Fill in phone number
      await page.fill('input[type="tel"], input.input-field-input', phoneNumber);

      // Click Next/Keep Signed In
      await page.click('button.btn-primary');

      // Wait for verification code input
      await page.waitForSelector('input[name="notsearch"]', { timeout: 10000 });

      // Note: At this point, user needs to enter verification code from Telegram app
      // This automation captures the flow up to verification
    }

    // Prove login attempt
    const currentUrl = page.url();

    await session.prove("telegram-login", [{
      service: "telegram",
      timestamp: new Date().toISOString(),
      success: false, // Telegram requires verification code from app
      url: currentUrl,
      method: "phone_verification",
      tier: "Tier 2 - Big Social",
      importance: "Crucial for crypto/tech communities, messaging",
      note: "Requires verification code from Telegram app to complete login"
    }]);

    await browser.close();

    return {
      success: false,
      service: "Telegram",
      message: "Login flow initiated (requires verification code from Telegram app)"
    };

  } catch (error) {
    console.error("Telegram login automation error:", error);
    throw error;
  }
}

loginToTelegram().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
