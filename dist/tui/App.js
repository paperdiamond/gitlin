import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from "react";
import { Box, Text, useApp, useInput } from "ink";
import { Spinner } from "@inkjs/ui";
import { useGitlin } from "./hooks/useGitlin.js";
import { Welcome } from "./components/Welcome.js";
import { CommentList } from "./components/CommentList.js";
import { IssueList } from "./components/IssueList.js";
import { IssueEditor } from "./components/IssueEditor.js";
import { Confirmation } from "./components/Confirmation.js";
import { Results } from "./components/Results.js";
export function App() {
    const { exit } = useApp();
    const { isInitialized, error: initError, initialize, fetchComments, checkExistingTickets, parseComments, createIssues, getLabels, verify, } = useGitlin();
    // App state
    const [screen, setScreen] = useState("welcome");
    const [repoInfo, setRepoInfo] = useState(null);
    const [comments, setComments] = useState([]);
    const [selectedCommentIds, setSelectedCommentIds] = useState(new Set());
    const [parsedIssues, setParsedIssues] = useState([]);
    const [enabledIssueIndices, setEnabledIssueIndices] = useState(new Set());
    const [editingIndex, setEditingIndex] = useState(null);
    const [availableLabels, setAvailableLabels] = useState([]);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loadingMessage, setLoadingMessage] = useState("");
    // Initialize on mount
    useEffect(() => {
        initialize();
    }, [initialize]);
    // Global keyboard shortcuts
    useInput((input, key) => {
        if (input === "q" && !["editing", "welcome"].includes(screen)) {
            exit();
        }
        if (input === "r" && screen === "error") {
            handleRestart();
        }
        if (key.escape) {
            if (screen === "editing") {
                setEditingIndex(null);
                setScreen("issues");
            }
            else if (screen === "issues") {
                setScreen("comments");
            }
            else if (screen === "comments") {
                setScreen("welcome");
            }
            else if (screen === "confirmation") {
                setScreen("issues");
            }
            else if (screen === "error") {
                handleRestart();
            }
        }
    });
    // Handle welcome submission
    const handleWelcomeSubmit = useCallback(async (owner, repo, prNumber) => {
        setRepoInfo({ owner, repo, prNumber });
        setScreen("fetching");
        setLoadingMessage("Verifying API connections...");
        try {
            const isValid = await verify();
            if (!isValid) {
                throw new Error("API verification failed");
            }
            setLoadingMessage("Fetching PR comments from GitHub...");
            const fetchedComments = await fetchComments(owner, repo, prNumber);
            if (fetchedComments.length === 0) {
                setError("No comments found on this PR.");
                setScreen("error");
                return;
            }
            setLoadingMessage("Checking for existing Linear tickets...");
            const commentsWithTickets = await checkExistingTickets(fetchedComments);
            setComments(commentsWithTickets);
            // Pre-select only comments without existing tickets
            setSelectedCommentIds(new Set(commentsWithTickets
                .filter((c) => !c.hasLinearTicket)
                .map((c) => c.id)));
            setScreen("comments");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setScreen("error");
        }
    }, [verify, fetchComments, checkExistingTickets]);
    // Handle comment selection complete
    const handleCommentsSelected = useCallback(async (selectedIds) => {
        if (selectedIds.size === 0) {
            setError("Please select at least one comment.");
            return;
        }
        setSelectedCommentIds(selectedIds);
        setScreen("parsing");
        setLoadingMessage("AI is analyzing comments...");
        try {
            const selectedComments = comments.filter((c) => selectedIds.has(c.id));
            // Fetch labels for editing
            setLoadingMessage("Fetching Linear labels...");
            const labels = await getLabels();
            setAvailableLabels(labels);
            setLoadingMessage("AI is analyzing comments...");
            const issues = await parseComments(selectedComments, {
                owner: repoInfo.owner,
                repo: repoInfo.repo,
                prNumber: repoInfo.prNumber,
            });
            if (issues.length === 0) {
                setError("No actionable items found in the selected comments.");
                setScreen("error");
                return;
            }
            setParsedIssues(issues);
            // Enable all issues by default
            setEnabledIssueIndices(new Set(issues.map((_, i) => i)));
            setScreen("issues");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setScreen("error");
        }
    }, [comments, repoInfo, parseComments, getLabels]);
    // Handle issue editing
    const handleEditIssue = useCallback((index) => {
        setEditingIndex(index);
        setScreen("editing");
    }, []);
    const handleSaveIssue = useCallback((index, issue) => {
        setParsedIssues((prev) => {
            const updated = [...prev];
            updated[index] = issue;
            return updated;
        });
        setEditingIndex(null);
        setScreen("issues");
    }, []);
    const handleToggleIssue = useCallback((index) => {
        setEnabledIssueIndices((prev) => {
            const next = new Set(prev);
            if (next.has(index)) {
                next.delete(index);
            }
            else {
                next.add(index);
            }
            return next;
        });
    }, []);
    // Handle confirmation
    const handleConfirm = useCallback(async () => {
        setScreen("creating");
        setLoadingMessage("Creating issues in Linear...");
        try {
            const prUrl = `https://github.com/${repoInfo.owner}/${repoInfo.repo}/pull/${repoInfo.prNumber}`;
            // Only create enabled issues
            const enabledIssues = parsedIssues.filter((_, i) => enabledIssueIndices.has(i));
            const creationResult = await createIssues(enabledIssues, prUrl);
            setResult(creationResult);
            setScreen("results");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setScreen("error");
        }
    }, [repoInfo, parsedIssues, enabledIssueIndices, createIssues]);
    // Handle restart
    const handleRestart = useCallback(() => {
        setScreen("welcome");
        setRepoInfo(null);
        setComments([]);
        setSelectedCommentIds(new Set());
        setParsedIssues([]);
        setEnabledIssueIndices(new Set());
        setEditingIndex(null);
        setResult(null);
        setError(null);
    }, []);
    // Show initialization error
    if (initError) {
        return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Text, { color: "red", bold: true, children: "Initialization Error" }), _jsx(Text, { color: "red", children: initError }), _jsx(Text, { dimColor: true, children: "Press any key to exit" })] }));
    }
    // Show loading during initialization
    if (!isInitialized) {
        return (_jsx(Box, { padding: 1, children: _jsx(Spinner, { label: "Initializing gitlin..." }) }));
    }
    // Render appropriate screen
    switch (screen) {
        case "welcome":
            return _jsx(Welcome, { onSubmit: handleWelcomeSubmit });
        case "fetching":
        case "parsing":
        case "creating":
            return (_jsx(Box, { padding: 1, children: _jsx(Spinner, { label: loadingMessage }) }));
        case "comments":
            return (_jsx(CommentList, { comments: comments, selectedIds: selectedCommentIds, onSubmit: handleCommentsSelected }));
        case "issues":
            return (_jsx(IssueList, { issues: parsedIssues, enabledIndices: enabledIssueIndices, onEdit: handleEditIssue, onToggle: handleToggleIssue, onConfirm: () => setScreen("confirmation") }));
        case "editing":
            return editingIndex !== null ? (_jsx(IssueEditor, { issue: parsedIssues[editingIndex], index: editingIndex, availableLabels: availableLabels, onSave: handleSaveIssue, onCancel: () => {
                    setEditingIndex(null);
                    setScreen("issues");
                } })) : null;
        case "confirmation":
            return (_jsx(Confirmation, { issues: parsedIssues.filter((_, i) => enabledIssueIndices.has(i)), onConfirm: handleConfirm, onCancel: () => setScreen("issues") }));
        case "results":
            return result ? (_jsx(Results, { result: result, onRestart: handleRestart, onExit: exit })) : null;
        case "error":
            return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Text, { color: "red", bold: true, children: "Error" }), _jsx(Text, { color: "red", children: error }), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "Press 'r' to restart or 'q' to quit" }) })] }));
        default:
            return null;
    }
}
//# sourceMappingURL=App.js.map