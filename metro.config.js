const { getDefaultConfig } = require('expo/metro-config');
const exclusionList = require('metro-config/private/defaults/exclusionList').default;

const config = getDefaultConfig(__dirname);

// OneDrive turns dotfiles under these tool directories into filesystem reparse
// points (Files On-Demand placeholders), which crashes Metro's file crawler
// (EINVAL on readlink). They're irrelevant to the app bundle anyway.
config.resolver.blockList = exclusionList([
  /.*\/\.claude\/.*/,
  /.*\/\.agents\/.*/,
  /.*\/\.git\/.*/,
]);

module.exports = config;
