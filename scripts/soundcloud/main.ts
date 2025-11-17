/**
 * SoundCloud Login Automation
 *
 * Tier 4: Creative & Portfolio - The standard for audio/music presence
 * Essential for musicians, producers, and audio creators
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToSoundCloud() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Navigate to SoundCloud
    await page.goto("https://soundcloud.com/");

    // Click Sign In
    await page.waitForSelector('a[href*="signin"], button:has-text("Sign in")', { timeout: 10000 });
    await page.click('a[href*="signin"], button:has-text("Sign in")');

    // Wait for login options
    await page.waitForSelector('button:has-text("Continue with"), input[type="email"]', { timeout: 10000 });

    // Check if email/password login is available
    const emailInputVisible = await page.locator('input[type="email"]').isVisible({ timeout: 2000 }).catch(() => false);

    if (emailInputVisible) {
      const email = process.env.SOUNDCLOUD_EMAIL || "";
      const password = process.env.SOUNDCLOUD_PASSWORD || "";

      if (email) {
        await page.fill('input[type="email"]', email);

        if (password) {
          await page.fill('input[type="password"]', password);
          await page.click('button[type="submit"]');
          await page.waitForLoadState('networkidle', { timeout: 15000 });
        }
      }
    }

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl === "https://soundcloud.com/" ||
                       (currentUrl.includes("soundcloud.com") && !currentUrl.includes("/signin"));

    await session.prove("soundcloud-login", [{
      service: "soundcloud",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "email_password_or_social",
      tier: "Tier 4 - Creative & Portfolio",
      importance: "Standard for audio/music presence, essential for musicians"
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "SoundCloud",
      message: isLoggedIn ? "Successfully logged into SoundCloud" : "Login flow initiated"
    };

  } catch (error) {
    console.error("SoundCloud login automation error:", error);
    throw error;
  }
}

loginToSoundCloud().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
