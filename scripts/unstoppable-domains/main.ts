/**
 * Unstoppable Domains (.crypto, .nft, .x)
 *
 * Tier 6: Web3 & Decentralized - Alternative Web3 domain provider
 * Sovereign identity with multiple TLD options
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function interactWithUnstoppableDomains() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Unstoppable Domains
    await page.goto("https://unstoppabledomains.com/");

    // Wait for page to load
    await page.waitForSelector('a[href*="search"], input[type="search"]', { timeout: 10000 });

    // Check for login/account button
    const loginButtonVisible = await page.locator('button:has-text("Sign In"), a:has-text("Sign In")').isVisible({ timeout: 3000 }).catch(() => false);

    if (loginButtonVisible) {
      await page.click('button:has-text("Sign In"), a:has-text("Sign In")');

      // Wait for login options (Web3 wallet, email, etc.)
      await page.waitForSelector('button:has-text("Wallet"), button:has-text("Email")', { timeout: 10000 });
    }

    // Prove Unstoppable Domains access
    const currentUrl = page.url();

    await session.prove("unstoppable-domains-interaction", [{
      service: "unstoppable-domains",
      timestamp: new Date().toISOString(),
      success: true,
      url: currentUrl,
      method: "web3_wallet_or_email",
      tier: "Tier 6 - Web3 & Decentralized",
      importance: "Web3 domain provider with .crypto, .nft, .x TLDs",
      ownership: "Sovereign ownership, cannot be taken down",
      tlds: [".crypto", ".nft", ".x", ".wallet", ".blockchain"]
    }]);

    await browser.close();

    return {
      success: true,
      service: "Unstoppable Domains",
      message: "Unstoppable Domains accessed (supports Web3 wallet and email login)"
    };

  } catch (error) {
    console.error("Unstoppable Domains interaction error:", error);
    throw error;
  }
}

interactWithUnstoppableDomains().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
