#!/usr/bin/env node

import { execSync } from "child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import * as readline from "readline/promises";
import { LinearClient } from "@linear/sdk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const gitlinDir = join(__dirname, "..");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                    gitlin Setup Wizard                        ║
╚═══════════════════════════════════════════════════════════════╝

This will help you:
  1. Install the GitHub Action workflow
  2. Add required secrets to your repository

`);

// Check if gh CLI is installed
function checkGhCli() {
  try {
    execSync("gh --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// Check if we're in a git repo
function checkGitRepo() {
  try {
    execSync("git rev-parse --git-dir", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// Get current repo name
function getRepoName(dir = ".") {
  try {
    const remote = execSync("git remote get-url origin", {
      encoding: "utf-8",
      cwd: dir,
    }).trim();
    // Extract owner/repo from git@github.com:owner/repo.git or https://github.com/owner/repo.git
    const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

// Detect target directory for installation
function getTargetDirectory() {
  const parentDir = join(gitlinDir, "..");

  // Check if parent is a git repo (meaning gitlin is cloned as subdirectory)
  try {
    execSync("git rev-parse --git-dir", { cwd: parentDir, stdio: "ignore" });

    // Check if parent is NOT the gitlin repo itself
    const parentRepoName = getRepoName(parentDir);
    const gitlinRepoName = getRepoName(gitlinDir);

    if (parentRepoName && parentRepoName !== gitlinRepoName) {
      return { dir: parentDir, repoName: parentRepoName };
    }
  } catch {
    // Parent is not a git repo
  }

  // Default to current directory
  return { dir: process.cwd(), repoName: getRepoName(process.cwd()) };
}

async function main() {
  // Detect target directory
  const target = getTargetDirectory();

  console.log(`📦 Target repository: ${target.repoName || "Unknown"}`);
  console.log(`📁 Installation directory: ${target.dir}\n`);

  const hasGhCli = checkGhCli();
  if (!hasGhCli) {
    console.log("⚠️  GitHub CLI (gh) not found.");
    console.log("   Install it to automatically set repository secrets:");
    console.log("   https://cli.github.com/\n");
    console.log("   For now, we'll just install the workflow file.\n");
  }

  // Step 1: Install workflow file
  console.log("Step 1: Installing GitHub Action workflow...");

  const workflowDir = join(target.dir, ".github", "workflows");
  const workflowFile = join(workflowDir, "gitlin.yml");

  if (existsSync(workflowFile)) {
    const overwrite = await rl.question(
      "  Workflow file already exists. Overwrite? (y/N): ",
    );
    if (overwrite.toLowerCase() !== "y") {
      console.log("  Skipping workflow installation.");
    } else {
      installWorkflow(workflowDir, workflowFile);
    }
  } else {
    installWorkflow(workflowDir, workflowFile);
  }

  // Step 2: Setup secrets
  if (!hasGhCli) {
    console.log("\n\nStep 2: Setting up secrets (Manual)");
    console.log("\nSince GitHub CLI is not installed, please manually add these secrets:");
    console.log("Go to: https://github.com/" + (target.repoName || "YOUR_REPO") + "/settings/secrets/actions\n");
    console.log("Required secrets:");
    console.log("  • LINEAR_API_KEY      - Get from https://linear.app/settings/api");
    console.log("  • LINEAR_TEAM_ID      - Your Linear team ID");
    console.log("  • ANTHROPIC_API_KEY   - Get from https://console.anthropic.com/");
  } else {
    console.log("\n\nStep 2: Setting up GitHub secrets...");
    const setupSecrets = await rl.question(
      "\nWould you like to add secrets now? (Y/n): ",
    );

    if (setupSecrets.toLowerCase() !== "n") {
      await addSecrets(target.dir);
    } else {
      console.log("\nSkipping secret setup. You can add them manually later:");
      console.log(
        "Go to: https://github.com/" + target.repoName + "/settings/secrets/actions",
      );
    }
  }

  console.log("\n\n✅ Setup complete!");
  console.log("\nNext steps:");
  console.log("  1. Make sure all secrets are configured");
  console.log('  2. Comment "/create-issues" on any PR to use the GitHub Action');
  console.log("  3. Or run 'pnpm run tui' for interactive issue creation");
  console.log("\nDocumentation: https://github.com/paperdiamond/gitlin\n");

  rl.close();
}

function installWorkflow(workflowDir, workflowFile) {
  mkdirSync(workflowDir, { recursive: true });

  const workflowContent = `name: Gitlin - Create Linear Issues

on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]

jobs:
  create-issues:
    # Only run if comment contains the trigger
    if: contains(github.event.comment.body, '/create-issues')
    runs-on: ubuntu-latest
    permissions:
      issues: write
      pull-requests: write
      contents: read

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "pnpm"

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build
        run: pnpm build

      - name: Get PR details (if PR comment)
        if: github.event.issue.pull_request
        id: pr
        uses: actions/github-script@v7
        with:
          script: |
            const pr = await github.rest.pulls.get({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: context.issue.number
            });
            return {
              title: pr.data.title,
              body: pr.data.body || '',
              number: context.issue.number
            };

      - name: Run Gitlin Bot
        env:
          LINEAR_API_KEY: \${{ secrets.LINEAR_API_KEY }}
          LINEAR_TEAM_ID: \${{ secrets.LINEAR_TEAM_ID }}
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          GITHUB_REPOSITORY_OWNER: \${{ github.repository_owner }}
          GITHUB_REPOSITORY: \${{ github.repository }}
          COMMENT_BODY: \${{ github.event.comment.body }}
          COMMENT_ID: \${{ github.event.comment.id }}
          PR_NUMBER: \${{ github.event.issue.pull_request && github.event.issue.number || '' }}
          ISSUE_NUMBER: \${{ !github.event.issue.pull_request && github.event.issue.number || '' }}
          PR_TITLE: \${{ steps.pr.outputs.result && fromJSON(steps.pr.outputs.result).title || '' }}
          PR_DESCRIPTION: \${{ steps.pr.outputs.result && fromJSON(steps.pr.outputs.result).body || '' }}
        run: node dist/index.js
`;

  writeFileSync(workflowFile, workflowContent);
  console.log("  ✅ Workflow installed at .github/workflows/gitlin.yml");
}

async function addSecrets(targetDir) {
  console.log("\nEnter your API keys (they will be added to GitHub secrets AND local .env):\n");

  const linearApiKey = await rl.question("  LINEAR_API_KEY (from https://linear.app/settings/api): ");

  if (!linearApiKey) {
    console.log("\n⚠️  Linear API key is required. Skipping secret setup.");
    return;
  }

  // Fetch Linear teams
  let linearTeamId;
  try {
    console.log("\n  Fetching your Linear teams...");
    const linearClient = new LinearClient({ apiKey: linearApiKey });
    const teams = await linearClient.teams();

    if (teams.nodes.length === 0) {
      console.log("\n⚠️  No teams found in your Linear workspace.");
      return;
    }

    if (teams.nodes.length === 1) {
      // Only one team, use it automatically
      linearTeamId = teams.nodes[0].id;
      console.log(`  ✅ Using team: ${teams.nodes[0].name} (${teams.nodes[0].key})`);
    } else {
      // Multiple teams, let user choose
      console.log("\n  Available teams:");
      teams.nodes.forEach((team, idx) => {
        console.log(`    ${idx + 1}. ${team.name} (${team.key})`);
      });

      const teamChoice = await rl.question("\n  Select team number: ");
      const teamIdx = parseInt(teamChoice, 10) - 1;

      if (teamIdx < 0 || teamIdx >= teams.nodes.length) {
        console.log("\n⚠️  Invalid team selection. Skipping secret setup.");
        return;
      }

      linearTeamId = teams.nodes[teamIdx].id;
      console.log(`  ✅ Selected: ${teams.nodes[teamIdx].name}`);
    }
  } catch (error) {
    console.error("\n❌ Failed to fetch Linear teams:", error.message);
    console.log("  Please check your LINEAR_API_KEY is valid.");
    return;
  }

  const anthropicApiKey = await rl.question("\n  ANTHROPIC_API_KEY (from https://console.anthropic.com/): ");

  if (!anthropicApiKey) {
    console.log("\n⚠️  Anthropic API key is required. Skipping secret setup.");
    return;
  }

  // Get GitHub token for local TUI use
  let githubToken = "";
  try {
    // Try to get token from gh CLI
    githubToken = execSync("gh auth token", { encoding: "utf-8" }).trim();
    console.log("\n  ✅ Using GitHub token from gh CLI");
  } catch {
    console.log("\n  Could not get GitHub token from gh CLI.");
    githubToken = await rl.question("  GITHUB_TOKEN (Personal Access Token with repo scope): ");
  }

  // Add to GitHub secrets
  try {
    console.log("\n  Adding secrets to GitHub...");
    execSync(`gh secret set LINEAR_API_KEY --body "${linearApiKey}"`, {
      cwd: targetDir,
      stdio: "ignore",
    });
    execSync(`gh secret set LINEAR_TEAM_ID --body "${linearTeamId}"`, {
      cwd: targetDir,
      stdio: "ignore",
    });
    execSync(`gh secret set ANTHROPIC_API_KEY --body "${anthropicApiKey}"`, {
      cwd: targetDir,
      stdio: "ignore",
    });
    console.log("  ✅ GitHub secrets added successfully!");
  } catch (error) {
    console.error("\n❌ Failed to add GitHub secrets:", error.message);
    console.log(
      "\nPlease add them manually at your repository's secrets page.",
    );
  }

  // Create local .env file for TUI
  try {
    const envContent = `# gitlin configuration (created by setup)
# DO NOT COMMIT THIS FILE

LINEAR_API_KEY=${linearApiKey}
LINEAR_TEAM_ID=${linearTeamId}
ANTHROPIC_API_KEY=${anthropicApiKey}
GITHUB_TOKEN=${githubToken}
`;

    const envPath = join(gitlinDir, ".env");
    writeFileSync(envPath, envContent);
    console.log("  ✅ Local .env file created for TUI usage");

    // Ensure .env is in .gitignore
    const gitignorePath = join(gitlinDir, ".gitignore");
    let gitignore = "";
    if (existsSync(gitignorePath)) {
      gitignore = readFileSync(gitignorePath, "utf-8");
    }
    if (!gitignore.includes(".env")) {
      writeFileSync(gitignorePath, gitignore + "\n.env\n");
      console.log("  ✅ Added .env to .gitignore");
    }
  } catch (error) {
    console.error("\n❌ Failed to create .env file:", error.message);
  }
}

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
