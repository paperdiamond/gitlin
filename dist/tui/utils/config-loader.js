import { config } from "dotenv";
/**
 * Load configuration from .env file
 * Expects the file to exist from `pnpm run setup`
 */
export function loadConfig() {
    // Load .env file
    config();
    const requiredVars = [
        "LINEAR_API_KEY",
        "LINEAR_TEAM_ID",
        "ANTHROPIC_API_KEY",
        "GITHUB_TOKEN",
    ];
    const missing = requiredVars.filter((v) => !process.env[v]);
    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(", ")}\n` +
            "Run 'pnpm run setup' first to configure gitlin.");
    }
    return {
        linearApiKey: process.env.LINEAR_API_KEY,
        linearTeamId: process.env.LINEAR_TEAM_ID,
        anthropicApiKey: process.env.ANTHROPIC_API_KEY,
        githubToken: process.env.GITHUB_TOKEN,
    };
}
//# sourceMappingURL=config-loader.js.map