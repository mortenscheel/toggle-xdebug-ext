#!/usr/bin/env node

import { config } from 'dotenv';
import webExt from 'web-ext';
import { existsSync, writeFileSync } from 'fs';
import { resolve } from 'path';

// Load environment variables from .env file
config();

// Validate required environment variables
const apiKey = process.env.WEB_EXT_API_KEY;
const apiSecret = process.env.WEB_EXT_API_SECRET;
const channel = process.env.WEB_EXT_CHANNEL || 'unlisted';
const license = process.env.WEB_EXT_LICENSE || 'MIT';

if (!apiKey || !apiSecret) {
  console.error('❌ Error: Missing required environment variables');
  console.error('');
  console.error('Please ensure your .env file contains:');
  console.error('  - WEB_EXT_API_KEY (JWT issuer from Mozilla)');
  console.error('  - WEB_EXT_API_SECRET (JWT secret from Mozilla)');
  console.error('  - WEB_EXT_CHANNEL (optional, defaults to "unlisted")');
  console.error('  - WEB_EXT_LICENSE (required for "listed", defaults to "MIT")');
  console.error('');
  console.error('Get credentials from: https://addons.mozilla.org/en-US/developers/addon/api/key/');
  process.exit(1);
}

// Check if Firefox build exists
const sourceDir = resolve(process.cwd(), 'dist/firefox');
if (!existsSync(sourceDir)) {
  console.error('❌ Error: Firefox build not found at dist/firefox');
  console.error('Run "npm run build:firefox" first');
  process.exit(1);
}

console.log('🔐 Signing Firefox extension...');
console.log(`   Channel: ${channel}`);
console.log(`   License: ${license}`);
console.log(`   Source: ${sourceDir}`);
console.log('');

try {
  // Build sign options
  const signOptions = {
    sourceDir,
    artifactsDir: resolve(process.cwd(), 'web-ext-artifacts'),
    apiKey,
    apiSecret,
    channel,
    amoBaseUrl: 'https://addons.mozilla.org/api/v5/',
    userAgentString: 'toggle-xdebug-ext/1.0.0',
  };

  // Create metadata file for listed channel (required on first submission)
  if (channel === 'listed') {
    const metadataPath = resolve(process.cwd(), '.amo-metadata.json');
    signOptions.amoMetadata = metadataPath;
    console.log(`📝 Added metadata file: ${metadataPath}`);
  }

  // Sign using web-ext API
  await webExt.cmd.sign(signOptions, {
    shouldExitProgram: false,
  });

  console.log('');
  console.log('✅ Extension signed successfully!');
  console.log('   Check web-ext-artifacts/ for the signed .xpi file');
} catch (error) {
  console.error('');
  console.error('❌ Signing failed:', error.message);
  console.error('Error:', error);
  process.exit(1);
}
