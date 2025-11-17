/**
 * GitHub Login Automation
 *
 * Tier 1: Identity Anchor - The "Social Security Number" for developers
 * Used as SSO for virtually all tech tools: Netlify, Vercel, Heroku, Railway, etc.
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToGitHub() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to GitHub login
    await page.goto("https://github.com/login");

    // Wait for username input
    await page.waitForSelector('input[name="login"], input#login_field', { timeout: 10000 });

    const username = process.env.GITHUB_USERNAME || "";
    const password = process.env.GITHUB_PASSWORD || "";

    if (username) {
      // Fill in username/email
      await page.fill('input[name="login"], input#login_field', username);

      // Fill in password
      await page.waitForSelector('input[name="password"], input#password', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="password"], input#password', password);

        // Click sign in button
        await page.click('input[type="submit"], button[type="submit"]');

        // Wait for navigation (may redirect to 2FA or home page)
        await page.waitForLoadState('networkidle', { timeout: 10000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://github.com/" ||
                       currentUrl.includes("github.com") && !currentUrl.includes("/login");

    // Check for logged-in indicators
    let userProfile = null;
    try {
      const avatarExists = await page.locator('img[alt*="@"]').first().isVisible({ timeout: 2000 });
      if (avatarExists) {
        userProfile = await page.getAttribute('img[alt*="@"]', 'alt');
      }
    } catch {
      // No avatar found, user might not be fully logged in
    }

    await session.prove("github-login", [{
      service: "github",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      userProfile: userProfile,
      ssoCapabilities: [
        "Netlify", "Vercel", "Heroku", "Railway",
        "Render", "DigitalOcean", "Linear", "Notion"
      ]
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "GitHub",
      message: isLoggedIn ? "Successfully logged into GitHub" : "Login flow initiated (2FA may be required)",
      userProfile
    };

  } catch (error) {
    console.error("GitHub login automation error:", error);
    throw error;
  }
}

loginToGitHub().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
