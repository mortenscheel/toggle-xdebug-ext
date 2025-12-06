# Toggle Xdebug Extension

A browser extension for Chrome and Firefox that allows you to easily toggle Xdebug debugging by managing the `XDEBUG_SESSION` cookie.

## Features

- **Simple Toggle**: Click the extension icon to enable/disable Xdebug
- **Visual Indicator**: Green icon when Xdebug is enabled, grey when disabled
- **Subdomain Support**: Cookie works across all subdomains of the current domain
- **Session Cookie**: Cookie is automatically cleared when browser closes
- **Cross-browser**: Works on both Chrome and Firefox

## Development

### Prerequisites

- Node.js (v18 or higher)
- npm

### Setup

```bash
npm install
```

### Build

Build for both Chrome and Firefox:
```bash
npm run build
```

Build for specific browser:
```bash
npm run build:chrome
npm run build:firefox
```

### Development Mode

Run the extension in development mode with auto-reload:

Chrome:
```bash
npm run dev:chrome
```

Firefox:
```bash
npm run dev:firefox
```

Brave (macOS):
```bash
npm run dev:brave
```

### Packaging

Package the extension for distribution:

```bash
npm run package          # Package for both browsers
npm run package:chrome   # Chrome only
npm run package:firefox  # Firefox only
```

This creates `.zip` files in the `dist/` directory.

### Firefox Signing

To sign the extension for Firefox Add-ons:

1. **Get API credentials** from [Mozilla Add-ons Developer Hub](https://addons.mozilla.org/en-US/developers/addon/api/key/)

2. **Create a `.env` file** from the example:
   ```bash
   cp .env.example .env
   ```

3. **Add your credentials** to `.env`:
   ```bash
   WEB_EXT_API_KEY=user:12345678:123      # Copy "JWT issuer" from Mozilla
   WEB_EXT_API_SECRET=your-secret-here    # Copy "JWT secret" from Mozilla
   WEB_EXT_CHANNEL=unlisted               # "unlisted" (self-host) or "listed" (on AMO)
   ```

4. **Sign the extension**:
   ```bash
   npm run sign:firefox
   ```

The signed `.xpi` file will be created in the `web-ext-artifacts/` directory.

**Channel options:**
- `unlisted` - Self-distributed (not listed on addons.mozilla.org)
- `listed` - Published on addons.mozilla.org (requires manual review)

### Code Quality

```bash
npm run lint        # Check for linting errors
npm run lint:fix    # Fix linting errors automatically
npm run format      # Format code with Prettier
npm run format:check # Check code formatting
```

## Project Structure

```
.
├── src/
│   ├── background.ts          # Main extension logic
│   ├── manifest.chrome.json   # Chrome manifest
│   ├── manifest.firefox.json  # Firefox manifest
│   └── types.d.ts            # TypeScript type definitions
├── dist/                      # Build output (generated)
│   ├── chrome/
│   └── firefox/
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
├── .eslintrc.json            # ESLint configuration
└── .prettierrc.json          # Prettier configuration
```

## Icons

Place your icon files in `src/icons/` with the following naming:

**Green (Xdebug enabled):**
- `icon-green-16.png`
- `icon-green-32.png`
- `icon-green-48.png`
- `icon-green-128.png`

**Grey (Xdebug disabled):**
- `icon-grey-16.png`
- `icon-grey-32.png`
- `icon-grey-48.png`
- `icon-grey-128.png`

## How It Works

1. Click the extension icon while on any website
2. The extension sets/removes the `XDEBUG_SESSION=1` cookie for the current domain
3. The cookie is set with the domain prefix (e.g., `.example.com`) to work on all subdomains
4. The icon color indicates the current state (green = enabled, grey = disabled)
5. The icon updates automatically when you switch tabs or navigate to different pages

## License

MIT
