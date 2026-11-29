// scripts/build.js
// Overrides CI environment variable so Cloudflare Pages / CI platforms don't treat ESLint warnings as fatal errors
process.env.CI = 'false';
require('react-scripts/scripts/build');
