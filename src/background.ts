import browser from 'webextension-polyfill';

const COOKIE_NAME = 'XDEBUG_SESSION';
const COOKIE_VALUE = '1';
const IS_DEV = import.meta.env.DEV;

// Development-only logging
const log = {
  info: (...args: unknown[]) => IS_DEV && console.log(...args),
  error: (...args: unknown[]) => IS_DEV && console.error(...args),
  warn: (...args: unknown[]) => IS_DEV && console.warn(...args),
};

type IconPaths = Record<string, string>;

const ICON_GREEN: IconPaths = {
  '16': 'icons/icon-green-16.png',
  '32': 'icons/icon-green-32.png',
  '48': 'icons/icon-green-48.png',
  '128': 'icons/icon-green-128.png',
};

const ICON_GREY: IconPaths = {
  '16': 'icons/icon-grey-16.png',
  '32': 'icons/icon-grey-32.png',
  '48': 'icons/icon-grey-48.png',
  '128': 'icons/icon-grey-128.png',
};

/**
 * Extract root domain from URL for cookie setting
 * Returns domain in format suitable for subdomain-wide cookies (e.g., ".example.com")
 */
function getDomainFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;

    // Don't set cookies for localhost or IP addresses
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      /^\d+\.\d+\.\d+\.\d+$/.test(hostname)
    ) {
      return hostname;
    }

    // Extract root domain (e.g., foo.bar.example.com -> example.com)
    const parts = hostname.split('.');

    // Edge case: hostname with fewer than 2 parts
    if (parts.length < 2) {
      return `.${hostname}`;
    }

    // Handle multi-part TLDs (e.g., .co.uk, .com.au)
    const multiPartTlds = ['co.uk', 'com.au', 'co.nz', 'co.za', 'com.br'];
    const lastTwoParts = parts.slice(-2).join('.');

    if (multiPartTlds.includes(lastTwoParts) && parts.length >= 3) {
      // Multi-part TLD: take last 3 parts (domain + multi-part TLD)
      const rootDomain = parts.slice(-3).join('.');
      return `.${rootDomain}`;
    }

    // Standard TLD: take last 2 parts (domain + TLD)
    const rootDomain = parts.slice(-2).join('.');
    return `.${rootDomain}`;
  } catch {
    return null;
  }
}

/**
 * Get the appropriate browser action API (Chrome MV3 vs Firefox MV2)
 */
function getBrowserAction() {
  return browser.action ?? browser.browserAction;
}

/**
 * Check if Xdebug cookie exists for the given domain
 */
async function hasXdebugCookie(url: string): Promise<boolean> {
  try {
    const cookies = await browser.cookies.getAll({
      name: COOKIE_NAME,
      url: url,
    });

    return cookies.length > 0 && cookies[0].value === COOKIE_VALUE;
  } catch (error) {
    log.error('Error checking cookie:', error);
    return false;
  }
}

/**
 * Set Xdebug cookie for the given domain
 */
async function setXdebugCookie(url: string): Promise<void> {
  try {
    const domain = getDomainFromUrl(url);
    if (!domain) {
      log.error('Invalid domain for URL:', url);
      return;
    }

    const urlObj = new URL(url);
    const isSecure = urlObj.protocol === 'https:';

    await browser.cookies.set({
      url: url,
      name: COOKIE_NAME,
      value: COOKIE_VALUE,
      domain: domain,
      path: '/',
      secure: isSecure,
      httpOnly: false,
      sameSite: 'lax',
    });

    log.info(`Xdebug cookie set for domain: ${domain}`);
  } catch (error) {
    log.error('Error setting cookie:', error);
  }
}

/**
 * Remove Xdebug cookie for the given domain
 */
async function removeXdebugCookie(url: string): Promise<void> {
  try {
    // Remove cookie by name and URL (removes all matching cookies)
    await browser.cookies.remove({
      url: url,
      name: COOKIE_NAME,
    });

    log.info('Xdebug cookie removed');
  } catch (error) {
    log.error('Error removing cookie:', error);
  }
}

/**
 * Update icon based on cookie state
 */
async function updateIcon(tabId: number, url: string): Promise<void> {
  try {
    const isEnabled = await hasXdebugCookie(url);
    const icon = isEnabled ? ICON_GREEN : ICON_GREY;
    const browserAction = getBrowserAction();

    if (browserAction) {
      await browserAction.setIcon({
        tabId: tabId,
        path: icon,
      });
    }
  } catch (error) {
    log.error('Error updating icon:', error);
  }
}

/**
 * Toggle Xdebug cookie on/off
 */
async function toggleXdebug(tab: browser.Tabs.Tab): Promise<void> {
  if (!tab.url || !tab.id) {
    log.error('Invalid tab');
    return;
  }

  const isEnabled = await hasXdebugCookie(tab.url);

  if (isEnabled) {
    await removeXdebugCookie(tab.url);
  } else {
    await setXdebugCookie(tab.url);
  }

  await updateIcon(tab.id, tab.url);
}

/**
 * Handle icon click
 */
async function handleIconClick(tab: browser.Tabs.Tab): Promise<void> {
  await toggleXdebug(tab);
}

/**
 * Handle tab activation (switching tabs)
 */
async function handleTabActivated(activeInfo: { tabId: number }): Promise<void> {
  try {
    const tab = await browser.tabs.get(activeInfo.tabId);
    if (tab.url) {
      await updateIcon(activeInfo.tabId, tab.url);
    }
  } catch (error) {
    log.error('Error handling tab activation:', error);
  }
}

/**
 * Handle tab updates (URL changes, page loads)
 */
async function handleTabUpdated(
  tabId: number,
  changeInfo: browser.Tabs.OnUpdatedChangeInfoType,
  tab: browser.Tabs.Tab
): Promise<void> {
  if (changeInfo.status === 'complete' && tab.url) {
    await updateIcon(tabId, tab.url);
  }
}

// Initialize listeners
const browserAction = getBrowserAction();
if (browserAction) {
  browserAction.onClicked.addListener(handleIconClick);
}

browser.tabs.onActivated.addListener(handleTabActivated);
browser.tabs.onUpdated.addListener(handleTabUpdated);

// Update icon for active tab on extension load
browser.tabs
  .query({ active: true, currentWindow: true })
  .then((tabs) => {
    if (tabs[0]?.id && tabs[0]?.url) {
      updateIcon(tabs[0].id, tabs[0].url);
    }
  })
  .catch((error) => {
    log.error('Error initializing icon:', error);
  });
