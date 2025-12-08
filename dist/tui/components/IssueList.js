import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Box, Text, useInput } from "ink";
const PRIORITY_CONFIG = {
    urgent: { emoji: "🔴", color: "red" },
    high: { emoji: "🟠", color: "yellow" },
    medium: { emoji: "🔵", color: "blue" },
    low: { emoji: "⚪", color: "gray" },
};
const EFFORT_EMOJI = {
    small: "🐇",
    medium: "🐕",
    large: "🐘",
};
const VISIBLE_COUNT = 8;
export function IssueList({ issues, onEdit, onDelete, onConfirm, }) {
    const [cursorIndex, setCursorIndex] = useState(0);
    // Calculate visible window
    const startIndex = Math.max(0, Math.min(cursorIndex - Math.floor(VISIBLE_COUNT / 2), issues.length - VISIBLE_COUNT));
    const endIndex = Math.min(startIndex + VISIBLE_COUNT, issues.length);
    const visibleIssues = issues.slice(startIndex, endIndex);
    useInput((input, key) => {
        if (key.upArrow || input === "k") {
            setCursorIndex((prev) => Math.max(0, prev - 1));
        }
        if (key.downArrow || input === "j") {
            setCursorIndex((prev) => Math.min(issues.length - 1, prev + 1));
        }
        if (key.return || input === "e") {
            onEdit(cursorIndex);
        }
        if (input === "d") {
            if (issues.length > 1) {
                onDelete(cursorIndex);
                setCursorIndex((prev) => Math.min(prev, issues.length - 2));
            }
        }
        if (input === "c") {
            onConfirm();
        }
    });
    const truncate = (text, maxLength) => {
        if (text.length <= maxLength)
            return text;
        return text.slice(0, maxLength - 3) + "...";
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, color: "cyan", children: "\uD83D\uDCCB Parsed Issues" }), _jsxs(Text, { dimColor: true, children: [" (", issues.length, " issues ready)"] })] }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "\u2328\uFE0F [Enter/e] Edit \u2022 [d] Delete \u2022 [c] Create All \u2022 [Esc] Back" }), issues.length > VISIBLE_COUNT && (_jsxs(Text, { dimColor: true, children: ["\u2191\u2193 Scroll to see all ", issues.length, " issues"] }))] }), startIndex > 0 && (_jsxs(Text, { dimColor: true, children: ["   \u2191 ", startIndex, " more above..."] })), _jsx(Box, { flexDirection: "column", children: visibleIssues.map((issue, visibleIndex) => {
                    const actualIndex = startIndex + visibleIndex;
                    const isCursor = actualIndex === cursorIndex;
                    const priorityConfig = PRIORITY_CONFIG[issue.priority.toLowerCase()] ||
                        PRIORITY_CONFIG.medium;
                    const effortEmoji = issue.effort
                        ? EFFORT_EMOJI[issue.effort] || "📦"
                        : "";
                    return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCursor ? "cyan" : undefined, children: isCursor ? "▸ " : "  " }), _jsxs(Text, { children: [priorityConfig.emoji, " "] }), _jsx(Text, { bold: true, color: isCursor ? "cyan" : undefined, children: truncate(issue.title, 50) })] }), _jsxs(Box, { marginLeft: 4, children: [_jsxs(Text, { color: priorityConfig.color, children: ["[", issue.priority, "]"] }), effortEmoji && _jsxs(Text, { children: [" ", effortEmoji] }), issue.labels && issue.labels.length > 0 && (_jsxs(Text, { dimColor: true, children: [" ", "\uD83C\uDFF7\uFE0F ", issue.labels.slice(0, 2).join(", "), issue.labels.length > 2 && ` +${issue.labels.length - 2}`] }))] })] }, actualIndex));
                }) }), endIndex < issues.length && (_jsxs(Text, { dimColor: true, children: ["   \u2193 ", issues.length - endIndex, " more below..."] })), _jsx(Box, { marginTop: 1, borderStyle: "round", borderColor: "green", paddingX: 1, children: _jsxs(Text, { color: "green", children: ["\uD83D\uDE80 Press 'c' to create ", issues.length, " issue", issues.length !== 1 ? "s" : "", " in Linear"] }) })] }));
}
//# sourceMappingURL=IssueList.js.map