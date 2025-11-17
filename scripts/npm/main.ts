/**
 * NPM (Node Package Manager) Login Automation
 *
 * Tier 3: Developer & Tech Identity - Package namespace for JavaScript/Node
 * Critical if you publish code packages; this namespace is scarce
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToNPM() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to NPM login
    await page.goto("https://www.npmjs.com/login");

    // Wait for username input
    await page.waitForSelector('input[name="name"]', { timeout: 10000 });

    const username = process.env.NPM_USERNAME || "";
    const password = process.env.NPM_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[name="name"]', username);

      // Fill in password
      await page.waitForSelector('input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://www.npmjs.com/" ||
                       (currentUrl.includes("npmjs.com") && !currentUrl.includes("/login"));

    await session.prove("npm-login", [{
      service: "npm",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Package namespace for JavaScript/Node, scarce resource for publishers"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "NPM",
      message: isLoggedIn ? "Successfully logged into NPM" : "Login flow initiated"
    };

  } catch (error) {
    console.error("NPM login automation error:", error);
    throw error;
  }
}

loginToNPM().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
