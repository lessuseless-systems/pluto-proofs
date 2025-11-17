/**
 * Docker Hub Login Automation
 *
 * Tier 3: Developer & Tech Identity - Container registry namespace
 * Essential for container developers and DevOps professionals
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToDockerHub() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to Docker Hub login
    await page.goto("https://hub.docker.com/login");

    // Wait for username input
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    const username = process.env.DOCKERHUB_USERNAME || "";
    const password = process.env.DOCKERHUB_PASSWORD || "";

    if (username) {
      // Fill in username
      await page.fill('input[name="username"]', username);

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
    const isLoggedIn = (currentUrl.includes("hub.docker.com") && !currentUrl.includes("/login")) ||
                       currentUrl.includes("hub.docker.com/repositories");

    await session.prove("dockerhub-login", [{
      service: "docker-hub",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "username_password",
      tier: "Tier 3 - Developer & Tech Identity",
      importance: "Container registry namespace, essential for DevOps and container developers"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "Docker Hub",
      message: isLoggedIn ? "Successfully logged into Docker Hub" : "Login flow initiated"
    };

  } catch (error) {
    console.error("Docker Hub login automation error:", error);
    throw error;
  }
}

loginToDockerHub().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
