import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Box, Text } from "ink";
import { Select, TextInput, Spinner } from "@inkjs/ui";
import { execSync } from "child_process";
const ASCII_ART = `
   ██████╗ ██╗████████╗██╗     ██╗███╗   ██╗
  ██╔════╝ ██║╚══██╔══╝██║     ██║████╗  ██║
  ██║  ███╗██║   ██║   ██║     ██║██╔██╗ ██║
  ██║   ██║██║   ██║   ██║     ██║██║╚██╗██║
  ╚██████╔╝██║   ██║   ███████╗██║██║ ╚████║
   ╚═════╝ ╚═╝   ╚═╝   ╚══════╝╚═╝╚═╝  ╚═══╝
`;
function detectCurrentRepo() {
    try {
        const remote = execSync("git remote get-url origin", {
            encoding: "utf-8",
            stdio: ["pipe", "pipe", "ignore"],
        }).trim();
        const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/);
        return match ? match[1] : null;
    }
    catch {
        return null;
    }
}
function fetchRecentRepos() {
    try {
        const output = execSync("gh repo list --limit 10 --json nameWithOwner -q '.[].nameWithOwner'", {
            encoding: "utf-8",
            stdio: ["pipe", "pipe", "ignore"],
        }).trim();
        return output.split("\n").filter(Boolean);
    }
    catch {
        return [];
    }
}
function fetchOpenPRs(repo) {
    try {
        const output = execSync(`gh pr list --repo ${repo} --state open --limit 15 --json number,title,author -q '.[] | "\\(.number)|\\(.title)|\\(.author.login)"'`, {
            encoding: "utf-8",
            stdio: ["pipe", "pipe", "ignore"],
        }).trim();
        if (!output)
            return [];
        return output
            .split("\n")
            .filter(Boolean)
            .map((line) => {
            const [num, title, author] = line.split("|");
            const truncatedTitle = title.length > 40 ? title.slice(0, 40) + "..." : title;
            return {
                label: `#${num} ${truncatedTitle} (@${author})`,
                value: num,
            };
        });
    }
    catch {
        return [];
    }
}
export function Welcome({ onSubmit }) {
    const [step, setStep] = useState("loading");
    const [repoOptions, setRepoOptions] = useState([]);
    const [prOptions, setPrOptions] = useState([]);
    const [selectedRepo, setSelectedRepo] = useState("");
    const [error, setError] = useState(null);
    useEffect(() => {
        const currentRepo = detectCurrentRepo();
        const recentRepos = fetchRecentRepos();
        const options = [];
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
    const handleRepoSelect = (value) => {
        if (value === "__manual__") {
            setStep("manual-repo");
        }
        else {
            setSelectedRepo(value);
            loadPRs(value);
        }
    };
    const loadPRs = (repo) => {
        setStep("pr-loading");
        const prs = fetchOpenPRs(repo);
        const options = prs.map((pr) => ({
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
    const handleManualRepoSubmit = (value) => {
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
    const handlePRSelect = (value) => {
        if (value === "__back__") {
            setStep("repo");
        }
        else if (value === "__manual__") {
            setStep("manual-pr");
        }
        else {
            const [owner, repo] = selectedRepo.split("/");
            onSubmit(owner, repo, parseInt(value, 10));
        }
    };
    const handleManualPRSubmit = (value) => {
        const prNumber = parseInt(value.trim(), 10);
        if (isNaN(prNumber) || prNumber <= 0) {
            setError("Invalid PR number. Enter a positive integer.");
            return;
        }
        const [owner, repo] = selectedRepo.split("/");
        onSubmit(owner, repo, prNumber);
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Box, { children: _jsx(Text, { color: "cyan", children: ASCII_ART }) }), _jsx(Box, { marginBottom: 1, children: _jsx(Text, { dimColor: true, children: "\uD83D\uDE80 Create Linear issues from PR comments" }) }), _jsx(Box, { flexDirection: "column", marginBottom: 1, children: _jsx(Text, { dimColor: true, children: "\u2328\uFE0F  [\u2191\u2193] Navigate \u2022 [Enter] Select \u2022 [Ctrl+C] Quit" }) }), step === "loading" && _jsx(Spinner, { label: "\uD83D\uDCE1 Loading repositories..." }), step === "repo" && (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, children: "\uD83D\uDCE6 Select repository:" }), repoOptions.length > 10 && (_jsxs(Text, { dimColor: true, children: ["   \u2191\u2193 Scroll to see all ", repoOptions.length, " options"] })), _jsx(Box, { marginTop: 1, children: _jsx(Select, { options: repoOptions, onChange: handleRepoSelect, visibleOptionCount: 10 }) })] })), step === "manual-repo" && (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { children: [_jsx(Text, { children: "\uD83D\uDCE6 Repository (owner/repo): " }), _jsx(TextInput, { placeholder: "e.g., facebook/react", onSubmit: handleManualRepoSubmit })] }), error && (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: "red", children: ["\u274C ", error] }) }))] })), step === "pr-loading" && _jsx(Spinner, { label: "\uD83D\uDD0D Loading open PRs..." }), step === "pr" && (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { dimColor: true, children: "\uD83D\uDCE6 Repository: " }), _jsx(Text, { color: "green", children: selectedRepo })] }), _jsx(Text, { bold: true, children: "\uD83D\uDD00 Select Pull Request:" }), prOptions.length > 10 && (_jsxs(Text, { dimColor: true, children: ["   \u2191\u2193 Scroll to see all ", prOptions.length, " PRs"] })), _jsx(Box, { marginTop: 1, children: prOptions.length > 1 ? (_jsx(Select, { options: prOptions, onChange: handlePRSelect, visibleOptionCount: 10 })) : (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "yellow", children: "\u26A0\uFE0F No open PRs found" }), _jsxs(Box, { marginTop: 1, children: [_jsx(Text, { children: "Enter PR number: " }), _jsx(TextInput, { placeholder: "e.g., 123", onSubmit: handleManualPRSubmit })] })] })) })] })), step === "manual-pr" && (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { dimColor: true, children: "\uD83D\uDCE6 Repository: " }), _jsx(Text, { color: "green", children: selectedRepo })] }), _jsxs(Box, { children: [_jsx(Text, { children: "\uD83D\uDD22 PR Number: " }), _jsx(TextInput, { placeholder: "e.g., 123", onSubmit: handleManualPRSubmit })] }), error && (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: "red", children: ["\u274C ", error] }) }))] }))] }));
}
//# sourceMappingURL=Welcome.js.map