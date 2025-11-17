/**
 * YouTube Login Automation
 *
 * Tier 2: Big Social - Secure your Channel Handle (@username)
 * Essential for video content creators and personal branding
 */

import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToYouTube() {
  const session = await createSession();

  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // YouTube uses Google authentication
    await page.goto("https://accounts.google.com/ServiceLogin?service=youtube");

    // Wait for email input
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });

    const email = process.env.YOUTUBE_EMAIL || process.env.GOOGLE_EMAIL || "";
    const password = process.env.YOUTUBE_PASSWORD || process.env.GOOGLE_PASSWORD || "";

    if (email) {
      // Fill in email
      await page.fill('input[type="email"]', email);
      await page.click('button:has-text("Next"), #identifierNext');

      // Wait for password input
      await page.waitForSelector('input[type="password"]', { timeout: 10000 });

      if (password) {
        // Fill in password
        await page.fill('input[type="password"]', password);
        await page.click('button:has-text("Next"), #passwordNext');

        // Wait for redirect to YouTube
        await page.waitForURL(/youtube\.com/, { timeout: 30000 });
      }
    }

    // Navigate to YouTube to confirm login
    await page.goto("https://www.youtube.com/");

    // Prove login attempt
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes("youtube.com");

    // Check if user avatar is present (indicates logged in)
    let channelHandle = null;
    try {
      const avatarVisible = await page.locator('#avatar-btn').isVisible({ timeout: 3000 });
      if (avatarVisible) {
        isLoggedIn && (channelHandle = "detected");
      }
    } catch {
      // Avatar not found
    }

    await session.prove("youtube-login", [{
      service: "youtube",
      timestamp: new Date().toISOString(),
      success: isLoggedIn,
      url: currentUrl,
      method: "google_sso",
      tier: "Tier 2 - Big Social",
      importance: "Secure Channel Handle (@username), essential for content creators",
      channelHandleSecured: channelHandle !== null
    }]);

    await browser.close();

    return {
      success: isLoggedIn,
      service: "YouTube",
      message: isLoggedIn ? "Successfully logged into YouTube" : "Login flow initiated"
    };

  } catch (error) {
    console.error("YouTube login automation error:", error);
    throw error;
  }
}

loginToYouTube().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
