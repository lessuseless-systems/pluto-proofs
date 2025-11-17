/**
 * Flickr Login Automation
 *
 * Tier 4: Creative & Portfolio - Still relevant for professional photographers' SEO
 * High search ranking for photography portfolios
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToFlickr() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Flickr login
    await page.goto("https://www.flickr.com/signin");

    // Flickr is owned by Yahoo, uses Yahoo login
    await page.waitForSelector('input[type="email"], input[name="username"]', { timeout: 10000 });

    const email = process.env.FLICKR_EMAIL || process.env.YAHOO_EMAIL || "";
    const password = process.env.FLICKR_PASSWORD || process.env.YAHOO_PASSWORD || "";

    if (email) {
      // Fill in email/username
      await page.fill('input[type="email"], input[name="username"]', email);

      // Click Next
      await page.click('button[type="submit"], input[type="submit"]');

      // Wait for password input
      await page.waitForSelector('input[type="password"], input[name="password"]', { timeout: 10000 });

      if (password) {
        await page.fill('input[type="password"], input[name="password"]', password);
        await page.click('button[type="submit"], input[type="submit"]');
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("flickr.com") && !currentUrl.includes("/signin");

    await session.prove("flickr-login", [{
      service: "flickr",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "yahoo_account",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Relevant for professional photographers, high SEO ranking",
      note: "Uses Yahoo account authentication"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Flickr",
      message: isLoggedIn ? "Successfully logged into Flickr" : "Login flow initiated (uses Yahoo account)"
    };

  } catch (error) {
    console.error("Flickr login automation error:", error);
    throw error;
  }
}

loginToFlickr().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
