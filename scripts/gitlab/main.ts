/**
 * GitLab Login Automation
 *
 * Tier 3: Developer & Tech Identity - Primary GitHub alternative
 * Essential for enterprise dev teams and self-hosted Git solutions
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToGitLab() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to GitLab login
    await page.goto("https://gitlab.com/users/sign_in");

    // Wait for username input
    await page.waitForSelector('input[name="user[login]"], input#user_login', { timeout: 10000 });

    const username = process.env.GITLAB_USERNAME || "";
    const password = process.env.GITLAB_PASSWORD || "";

    if (username) {
      // Fill in username/email
      await page.fill('input[name="user[login]"], input#user_login', username);

      // Fill in password
      await page.waitForSelector('input[name="user[password]"], input#user_password', { timeout: 5000 });

      if (password) {
        await page.fill('input[name="user[password]"], input#user_password', password);

        // Click sign in button
        await page.click('button[type="submit"], input[type="submit"]');

        // Wait for navigation
        await page.waitForLoadState('networkidle', { timeout: 15000 });
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://gitlab.com/" ||
                       (currentUrl.includes("gitlab.com") && !currentUrl.includes("/users/sign_in"));

    await session.prove("gitlab-login", [{
      service: "gitlab",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Primary GitHub alternative for enterprise and self-hosted solutions"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "GitLab",
      message: isLoggedIn ? "Successfully logged into GitLab" : "Login flow initiated"
    };

  } catch (error) {
    console.error("GitLab login automation error:", error);
    throw error;
  }
}

loginToGitLab().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
