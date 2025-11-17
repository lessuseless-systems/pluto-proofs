/**
 * PyPI (Python Package Index) Login Automation
 *
 * Tier 3: Developer & Tech Identity - Package namespace for Python
 * Critical for Python developers who publish packages
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToPyPI() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to PyPI login
    await page.goto("https://pypi.org/account/login/");

    // Wait for username input
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    const username = process.env.PYPI_USERNAME || "";
    const password = process.env.PYPI_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[name="username"]', username);

      // Fill in password
      await page.waitForSelector('input[name="password"]', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"]', password);

        // Click sign in button
        await page.click('button[type="submit"], input[value="Sign in"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("pypi.org") && !currentUrl.includes("/account/login");

    await session.prove("pypi-login", [{
      service: "pypi",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Package namespace for Python, essential for package publishers"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "PyPI",
      message: isLoggedIn ? "Successfully logged into PyPI" : "Login flow initiated"
    };

  } catch (error) {
    console.error("PyPI login automation error:", error);
    throw error;
  }
}

loginToPyPI().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
