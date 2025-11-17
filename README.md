# Pluto Login Automations Library

A comprehensive library of Pluto automation scripts for logging into popular services across the web. This collection covers identity anchors, social platforms, developer tools, creative portfolios, gaming services, and Web3/decentralized platforms.

## Overview

This library provides automated login workflows for 40+ popular services, organized by tier and importance for digital identity management. Each automation is built using the Pluto framework with TypeScript and Playwright.

## Architecture

```
pluto-login-automations/
├── config/
│   └── vite.config.scripts.ts    # Build configuration
├── scripts/
│   ├── google/                    # Tier 1: Identity Anchors
│   ├── microsoft/
│   ├── apple/
│   ├── github/
│   ├── facebook/
│   ├── twitter/
│   ├── linkedin/
│   ├── instagram/                 # Tier 2: Big Social
│   ├── tiktok/
│   ├── youtube/
│   ├── reddit/
│   ├── discord/
│   ├── pinterest/
│   ├── telegram/
│   ├── snapchat/
│   ├── stackoverflow/             # Tier 3: Developer & Tech
│   ├── gitlab/
│   ├── npm/
│   ├── pypi/
│   ├── docker-hub/
│   ├── producthunt/
│   ├── hackernews/
│   ├── devto/
│   ├── behance/                   # Tier 4: Creative & Portfolio
│   ├── dribbble/
│   ├── medium/
│   ├── vimeo/
│   ├── soundcloud/
│   ├── artstation/
│   ├── flickr/
│   ├── twitch/                    # Tier 5: Gaming & Streaming
│   ├── steam/
│   ├── playstation/
│   ├── xbox/
│   ├── epic-games/
│   ├── roblox/
│   ├── ens/                       # Tier 6: Web3 & Decentralized
│   ├── unstoppable-domains/
│   ├── lens-protocol/
│   ├── mastodon/
│   └── bluesky/
├── package.json
├── tsconfig.json
└── README.md
```

## Service Tiers

### Tier 1: The "Identity Anchors" (SSO Providers)
*The most critical. These handle SSO across thousands of services.*

- **Google / Gmail** - The absolute baseline for the web
- **Microsoft (Outlook/Live)** - Critical for enterprise and Xbox ecosystems
- **Apple ID** - Essential for mobile/creative ecosystem
- **GitHub** - The "Social Security Number" for developers
- **Facebook (Meta)** - Primary SSO for thousands of consumer apps
- **X (Twitter)** - Widely used in crypto/tech/media space
- **LinkedIn** - Primary identity layer for the professional world

### Tier 2: The "Big Social" (High Visibility)
*High impersonation risk, essential for personal branding.*

- **Instagram** - Default visual portfolio
- **TikTok** - Current driver of viral relevance
- **YouTube** - Secure your Channel Handle (@username)
- **Pinterest** - Surprisingly high SEO ranking
- **Reddit** - Permanent record of specialized knowledge
- **Snapchat** - Important for younger demographics
- **Telegram** - Crucial for crypto/tech communities
- **Discord** - Supports unique usernames

### Tier 3: Developer & Tech Identity
*Your resume and reputation in tech.*

- **Stack Overflow** - Reputation system for knowledge
- **GitLab** - Alternative to GitHub
- **NPM** - Package namespace for JavaScript/Node
- **PyPI** - Package namespace for Python
- **Docker Hub** - Container registry namespace
- **Product Hunt** - Identity for launching products
- **Hacker News** - High-value tech community identity
- **Dev.to** - Popular developer blogging platform

### Tier 4: Creative & Portfolio
*For designers, writers, and artists.*

- **Behance (Adobe)** - Standard for design portfolios
- **Dribbble** - For UI/UX and graphic designers
- **Medium** - For long-form writing and essays
- **Vimeo** - The "pro" alternative to YouTube
- **SoundCloud** - Standard for audio/music presence
- **ArtStation** - Standard for 3D and game art
- **Flickr** - Relevant for professional photographers

### Tier 5: Gaming & Streaming
*Gaming handles often become primary virtual identities.*

- **Twitch** - Primary live-streaming identity
- **Steam** - Largest PC gaming platform
- **PlayStation Network (PSN)** - PlayStation ecosystem
- **Xbox Live (Gamertag)** - Microsoft gaming identity
- **Epic Games** - For Fortnite and Unreal Engine
- **Roblox** - Massive social gaming ecosystem

### Tier 6: Web3 & Decentralized (Future-Proofing)
*Sovereign identities you own forever.*

- **ENS (.eth)** - Ethereum Name Service, gold standard for Web3
- **Unstoppable Domains** - Providers of .crypto, .nft, .x domains
- **Lens Protocol** - Decentralized social graph
- **Mastodon** - Largest decentralized social network
- **Bluesky** - Decentralized Twitter alternative (AT Protocol)

## Installation

```bash
npm install
```

## Usage

### Running Individual Scripts

Development mode (with watch):
```bash
npm run dev:google
npm run dev:github
npm run dev:twitter
```

Build only:
```bash
npm run build:google
npm run build:github
npm run build:twitter
```

### Build All Tier 1 Scripts

```bash
npm run build:all
```

## Environment Variables

Each script can optionally use environment variables for credentials:

### Tier 1
```bash
GOOGLE_EMAIL=your@email.com
GOOGLE_PASSWORD=yourpassword
MICROSOFT_EMAIL=your@email.com
MICROSOFT_PASSWORD=yourpassword
APPLE_ID=your@email.com
APPLE_PASSWORD=yourpassword
GITHUB_USERNAME=yourusername
GITHUB_PASSWORD=yourpassword
FACEBOOK_EMAIL=your@email.com
FACEBOOK_PASSWORD=yourpassword
TWITTER_USERNAME=yourusername
TWITTER_PASSWORD=yourpassword
LINKEDIN_EMAIL=your@email.com
LINKEDIN_PASSWORD=yourpassword
```

### Tier 2
```bash
INSTAGRAM_USERNAME=yourusername
INSTAGRAM_PASSWORD=yourpassword
TIKTOK_USERNAME=yourusername
TIKTOK_PASSWORD=yourpassword
YOUTUBE_EMAIL=your@email.com
YOUTUBE_PASSWORD=yourpassword
# ... and so on
```

## Security Notes

- **Never commit credentials** to version control
- Use environment variables or Pluto secrets management
- Many services require 2FA for full authentication
- Some scripts capture login flows up to 2FA verification
- Web3 services require wallet connections (MetaMask, WalletConnect, etc.)

## Authentication Methods

Different services use different authentication methods:

- **Email/Password**: Traditional credentials
- **Username/Password**: Username-based login
- **SSO**: Single Sign-On (Google, GitHub, etc.)
- **Magic Link**: Passwordless email-based auth
- **Web3 Wallet**: Cryptocurrency wallet connection
- **2FA/MFA**: Two-factor authentication required

## Limitations

### Services Requiring 2FA
- **Apple ID** - Typically requires 2FA
- **Steam** - Requires Steam Guard
- **Telegram** - Requires verification code from app
- **GitHub** - May require 2FA

### Services Using Social Login Only
- **Product Hunt** - Primarily Twitter/Google/Facebook
- **Medium** - Magic link or Google sign-in
- **Dev.to** - Primarily GitHub/Twitter

### Web3 Services
- **ENS** - Requires Web3 wallet
- **Unstoppable Domains** - Web3 wallet or email
- **Lens Protocol** - Requires Web3 wallet on Polygon

## Pluto Proof Format

Each automation generates a proof using the Pluto framework:

```typescript
await session.prove("service-login", [{
  service: "service-name",
  timestamp: new Date().toISOString(),
  success: true/false,
  url: currentUrl,
  method: "authentication-method",
  tier: "Tier X - Category",
  importance: "Description of importance"
}]);
```

## Development

### Adding a New Service

1. Create directory: `mkdir -p scripts/new-service`
2. Create main.ts with automation logic
3. Add scripts to package.json:
   ```json
   "dev:new-service": "vite build --config config/vite.config.scripts.ts --watch --mode development new-service",
   "build:new-service": "vite build --config config/vite.config.scripts.ts new-service"
   ```
4. Test with: `npm run dev:new-service`

### Script Template

```typescript
import { createSession } from "@plutoxyz/automation";
import { chromium } from "playwright-core";
import { createPlutoPage } from "@plutoxyz/automation-utils";

async function loginToService() {
  const session = await createSession();
  try {
    const browser = await chromium.connectOverCDP(await session.cdp());
    const context = browser.contexts()[0];
    const page = createPlutoPage(context);

    // Your automation logic here

    await session.prove("service-login", [{
      // Your proof data
    }]);

    await browser.close();
  } catch (error) {
    console.error("Error:", error);
    throw error;
  }
}

loginToService().then(result => {
  console.log(result);
}).catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
```

## References

- [Pluto Documentation](https://docs.pluto.xyz/)
- [Pluto Automation Guide](https://docs.pluto.xyz/guides/advanced-automation)
- [Playwright Documentation](https://playwright.dev/)

## License

MIT

## Contributing

Contributions welcome! Please:
1. Follow the existing script structure
2. Include proper error handling
3. Document authentication methods
4. Test with actual credentials in a safe environment
5. Never commit credentials

## Disclaimer

This library is for educational and legitimate automation purposes only. Always:
- Respect service Terms of Service
- Use your own credentials
- Implement rate limiting
- Handle sensitive data securely
- Obtain proper authorization before automating logins

## Priority Checklist

If you only have 10 minutes, secure these 5:
1. ✅ **Google** (SSO for everything)
2. ✅ **GitHub** (SSO for tech)
3. ✅ **X / Twitter** (Public square)
4. ✅ **LinkedIn** (Professional Resume)
5. 🌐 **Your .com Domain** (Ultimate ownership)
