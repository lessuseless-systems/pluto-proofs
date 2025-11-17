/**
 * ENS (.eth) - Ethereum Name Service
 *
 * Tier 6: Web3 & Decentralized - The gold standard for Web3 identity
 * Sovereign identity: you pay once and own it forever
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function interactWithENS() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to ENS app
    await page.goto("https://app.ens.domains/");

    // Wait for connect wallet button
    await page.waitForSelector('button:has-text("Connect"), button:has-text("Connect Wallet")', { timeout: 10000 });

    // Click connect wallet
    await page.click('button:has-text("Connect"), button:has-text("Connect Wallet")');

    // Wait for wallet options (MetaMask, WalletConnect, etc.)
    await page.waitForSelector('button:has-text("MetaMask"), button:has-text("WalletConnect")', { timeout: 10000 });

    // Prove ENS app access
    const currentUrl = page.url();

    await session.prove("ens-interaction", [{
      service: "ens",
      timestamp: new Date().toISOString(),
      success: true,
      url: currentUrl,
      method: "web3_wallet_connection",
      tier: "Tier 6 - Web3 & Decentralized",
      importance: "Gold standard for Web3 identity, sovereign ownership",
      ownership: "You own your .eth name forever, no company can delete it",
      note: "Requires Web3 wallet (MetaMask, WalletConnect, etc.) for full interaction"
    }]);

    await browser.close();

    return {
      success: true,
      service: "ENS (Ethereum Name Service)",
      message: "ENS app accessed (requires Web3 wallet for registration/management)"
    };

  } catch (error) {
    console.error("ENS interaction error:", error);
    throw error;
  }
}

interactWithENS().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
