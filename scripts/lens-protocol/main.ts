/**
 * Lens Protocol
 *
 * Tier 6: Web3 & Decentralized - A decentralized social graph
 * Web3-native social identity owned by you
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function interactWithLens() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Lens Protocol app (Hey.xyz is a popular Lens client)
    await page.goto("https://hey.xyz/");

    // Wait for connect wallet or login
    await page.waitForSelector('button:has-text("Login"), button:has-text("Connect")', { timeout: 10000 });

    // Click login/connect
    await page.click('button:has-text("Login"), button:has-text("Connect")');

    // Wait for wallet connection options
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Prove Lens Protocol access
    const currentUrl = page.url();

    await session.prove("lens-protocol-interaction", [{
      service: "lens-protocol",
      timestamp: new Date().toISOString(),
      success: true,
      url: currentUrl,
      method: "web3_wallet_connection",
      tier: "Tier 6 - Web3 & Decentralized",
      importance: "Decentralized social graph, Web3-native identity",
      ownership: "Your social graph is owned by you, portable across apps",
      note: "Requires Web3 wallet (typically Polygon network)"
    }]);

    await browser.close();

    return {
      success: true,
      service: "Lens Protocol",
      message: "Lens Protocol app accessed (requires Web3 wallet on Polygon)"
    };

  } catch (error) {
    console.error("Lens Protocol interaction error:", error);
    throw error;
  }
}

interactWithLens().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
