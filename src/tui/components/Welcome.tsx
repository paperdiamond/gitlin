import React, { useState, useEffect } from "react";
import { Box, Text } from "ink";
import { Select, TextInput, Spinner } from "@inkjs/ui";
import { execSync } from "child_process";

interface WelcomeProps {
  onSubmit: (owner: string, repo: string, prNumber: number) => void;
}

type InputStep =
  | "loading"
  | "repo"
  | "manual-repo"
  | "pr-loading"
  | "pr"
  | "manual-pr";

interface RepoOption {
  label: string;
  value: string;
}

interface PROption {
  label: string;
  value: string;
}

const ASCII_ART = `
   ██████╗ ██╗████████╗██╗     ██╗███╗   ██╗
  ██╔════╝ ██║╚══██╔══╝██║     ██║████╗  ██║
  ██║  ███╗██║   ██║   ██║     ██║██╔██╗ ██║
  ██║   ██║██║   ██║   ██║     ██║██║╚██╗██║
  ╚██████╔╝██║   ██║   ███████╗██║██║ ╚████║
   ╚═════╝ ╚═╝   ╚═╝   ╚══════╝╚═╝╚═╝  ╚═══╝
`;

function detectCurrentRepo(): string | null {
  try {
    const remote = execSync("git remote get-url origin", {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
    const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function fetchRecentRepos(): string[] {
  try {
    const output = execSync(
      "gh repo list --limit 10 --json nameWithOwner -q '.[].nameWithOwner'",
      {
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim();
    return output.split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

function fetchOpenPRs(repo: string): PROption[] {
  try {
    const output = execSync(
      `gh pr list --repo ${repo} --state open --limit 15 --json number,title,author -q '.[] | "\\(.number)|\\(.title)|\\(.author.login)"'`,
      {
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim();

    if (!output) return [];

    return output
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [num, title, author] = line.split("|");
        const truncatedTitle =
          title.length > 40 ? title.slice(0, 40) + "..." : title;
        return {
          label: `#${num} ${truncatedTitle} (@${author})`,
          value: num,
        };
      });
  } catch {
    return [];
  }
}

export function Welcome({ onSubmit }: WelcomeProps) {
  const [step, setStep] = useState<InputStep>("loading");
  const [repoOptions, setRepoOptions] = useState<RepoOption[]>([]);
  const [prOptions, setPrOptions] = useState<PROption[]>([]);
  const [selectedRepo, setSelectedRepo] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const currentRepo = detectCurrentRepo();
    const recentRepos = fetchRecentRepos();

    const options: RepoOption[] = [];

    if (currentRepo) {
      options.push({
        label: `📂 ${currentRepo} (current)`,
        value: currentRepo,
      });
    }

    for (const repo of recentRepos) {
      if (repo !== currentRepo) {
        options.push({ label: `📁 ${repo}`, value: repo });
      }
    }

    options.push({
      label: "✏️  Other (enter manually)...",
      value: "__manual__",
    });

    setRepoOptions(options);
    setStep("repo");
  }, []);

  const handleRepoSelect = (value: string) => {
    if (value === "__manual__") {
      setStep("manual-repo");
    } else {
      setSelectedRepo(value);
      loadPRs(value);
    }
  };

  const loadPRs = (repo: string) => {
    setStep("pr-loading");
    const prs = fetchOpenPRs(repo);

    const options: PROption[] = prs.map((pr) => ({
      label: `🔀 ${pr.label}`,
      value: pr.value,
    }));

    options.push({
      label: "✏️  Enter PR number manually...",
      value: "__manual__",
    });

    options.push({
      label: "⬅️  Go back to repository selection",
      value: "__back__",
    });

    setPrOptions(options);
    setStep("pr");
  };

  const handleManualRepoSubmit = (value: string) => {
    const trimmed = value.trim();
    const match = trimmed.match(/^([^/]+)\/([^/]+)$/);
    if (!match) {
      setError("Invalid format. Use: owner/repo (e.g., facebook/react)");
      return;
    }
    setSelectedRepo(trimmed);
    setError(null);
    loadPRs(trimmed);
  };

  const handlePRSelect = (value: string) => {
    if (value === "__back__") {
      setStep("repo");
    } else if (value === "__manual__") {
      setStep("manual-pr");
    } else {
      const [owner, repo] = selectedRepo.split("/");
      onSubmit(owner, repo, parseInt(value, 10));
    }
  };

  const handleManualPRSubmit = (value: string) => {
    const prNumber = parseInt(value.trim(), 10);
    if (isNaN(prNumber) || prNumber <= 0) {
      setError("Invalid PR number. Enter a positive integer.");
      return;
    }
    const [owner, repo] = selectedRepo.split("/");
    onSubmit(owner, repo, prNumber);
  };

  return (
    <Box flexDirection="column" padding={1}>
      <Box>
        <Text color="cyan">{ASCII_ART}</Text>
      </Box>

      <Box marginBottom={1}>
        <Text dimColor>🚀 Create Linear issues from PR comments</Text>
      </Box>

      <Box flexDirection="column" marginBottom={1}>
        <Text dimColor>⌨️ [↑↓] Navigate • [Enter] Select • [Ctrl+C] Quit</Text>
      </Box>

      {step === "loading" && <Spinner label="📡 Loading repositories..." />}

      {step === "repo" && (
        <Box flexDirection="column">
          <Text bold>📦 Select repository:</Text>
          {repoOptions.length > 10 && (
            <Text dimColor>
              {" "}
              ↑↓ Scroll to see all {repoOptions.length} options
            </Text>
          )}
          <Box marginTop={1}>
            <Select
              options={repoOptions}
              onChange={handleRepoSelect}
              visibleOptionCount={10}
            />
          </Box>
        </Box>
      )}

      {step === "manual-repo" && (
        <Box flexDirection="column">
          <Box>
            <Text>📦 Repository (owner/repo): </Text>
            <TextInput
              placeholder="e.g., facebook/react"
              onSubmit={handleManualRepoSubmit}
            />
          </Box>
          {error && (
            <Box marginTop={1}>
              <Text color="red">❌ {error}</Text>
            </Box>
          )}
        </Box>
      )}

      {step === "pr-loading" && <Spinner label="🔍 Loading open PRs..." />}

      {step === "pr" && (
        <Box flexDirection="column">
          <Box marginBottom={1}>
            <Text dimColor>📦 Repository: </Text>
            <Text color="green">{selectedRepo}</Text>
          </Box>
          <Text bold>🔀 Select Pull Request:</Text>
          {prOptions.length > 10 && (
            <Text dimColor> ↑↓ Scroll to see all {prOptions.length} PRs</Text>
          )}
          <Box marginTop={1}>
            {prOptions.length > 1 ? (
              <Select
                options={prOptions}
                onChange={handlePRSelect}
                visibleOptionCount={10}
              />
            ) : (
              <Box flexDirection="column">
                <Text color="yellow">⚠️ No open PRs found</Text>
                <Box marginTop={1}>
                  <Text>Enter PR number: </Text>
                  <TextInput
                    placeholder="e.g., 123"
                    onSubmit={handleManualPRSubmit}
                  />
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {step === "manual-pr" && (
        <Box flexDirection="column">
          <Box marginBottom={1}>
            <Text dimColor>📦 Repository: </Text>
            <Text color="green">{selectedRepo}</Text>
          </Box>
          <Box>
            <Text>🔢 PR Number: </Text>
            <TextInput
              placeholder="e.g., 123"
              onSubmit={handleManualPRSubmit}
            />
          </Box>
          {error && (
            <Box marginTop={1}>
              <Text color="red">❌ {error}</Text>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
