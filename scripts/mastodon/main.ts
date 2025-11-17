/**
 * Mastodon
 *
 * Tier 6: Web3 & Decentralized - The biggest decentralized social network
 * Federated identity across instances
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToMastodon() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to major Mastodon instance (mastodon.social)
    await page.goto("https://mastodon.social/auth/sign_in");

    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="user[email]"]', { timeout: 10000 });

    const email = process.env.MASTODON_EMAIL || "";
    const password = process.env.MASTODON_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"], input[name="user[email]"]', email);

      // Fill in password
      await page.waitForSelector('input[type="password"], input[name="user[password]"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[type="password"], input[name="user[password]"]', password);

        // Click log in button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("mastodon.social") && !currentUrl.includes("/auth/sign_in");

    await session.prove("mastodon-login", [{
      service: "mastodon",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password",
      tier: "Tier 6 - Web3 & Decentralized",
      importance: "Largest decentralized social network, federated identity",
      instance: "mastodon.social",
      note: "Username format: @username@instance.domain"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Mastodon",
      message: isLoggedIn ? "Successfully logged into Mastodon" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Mastodon login automation error:", error);
    throw error;
  }
}

loginToMastodon().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
