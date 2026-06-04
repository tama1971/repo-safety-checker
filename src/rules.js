export const riskyFilePatterns = [
  /^\.env$/,
  /^\.env\./,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.sqlite$/i,
  /\.db$/i,
  /^id_rsa$/,
  /^id_ed25519$/,
];

export const ignoredDirectories = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "coverage",
  ".next",
  ".cache",
]);

export const recommendedGitignoreEntries = [
  ".env",
  ".env.*",
  "*.pem",
  "*.key",
  "*.p12",
  "*.sqlite",
  "*.db",
  "node_modules/",
  ".DS_Store",
];

export const secretLikePattern =
  /\b(API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY|ACCESS_KEY|CLIENT_SECRET)\b\s*[:=]/i;
