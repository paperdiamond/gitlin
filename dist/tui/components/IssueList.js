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
export function IssueList({ issues, enabledIndices, onEdit, onToggle, onConfirm, }) {
    const [cursorIndex, setCursorIndex] = useState(0);
    const enabledCount = enabledIndices.size;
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
        if (input === " " || input === "t") {
            onToggle(cursorIndex);
        }
        if (input === "c" && enabledCount > 0) {
            onConfirm();
        }
    });
    const truncate = (text, maxLength) => {
        if (text.length <= maxLength)
            return text;
        return text.slice(0, maxLength - 3) + "...";
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, color: "cyan", children: "\uD83D\uDCCB Parsed Issues" }), _jsxs(Text, { dimColor: true, children: [" ", "(", enabledCount, "/", issues.length, " enabled)"] })] }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "\u2328\uFE0F [Space/t] Toggle \u2022 [Enter/e] Edit \u2022 [c] Create \u2022 [Esc] Back" }), issues.length > VISIBLE_COUNT && (_jsxs(Text, { dimColor: true, children: ["\u2191\u2193 Scroll to see all ", issues.length, " issues"] }))] }), startIndex > 0 && _jsxs(Text, { dimColor: true, children: [" \u2191 ", startIndex, " more above..."] }), _jsx(Box, { flexDirection: "column", children: visibleIssues.map((issue, visibleIndex) => {
                    const actualIndex = startIndex + visibleIndex;
                    const isCursor = actualIndex === cursorIndex;
                    const isEnabled = enabledIndices.has(actualIndex);
                    const priorityConfig = PRIORITY_CONFIG[issue.priority.toLowerCase()] ||
                        PRIORITY_CONFIG.medium;
                    const effortEmoji = issue.effort
                        ? EFFORT_EMOJI[issue.effort] || "📦"
                        : "";
                    return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCursor ? "cyan" : undefined, children: isCursor ? "▸ " : "  " }), _jsxs(Text, { color: isEnabled ? "green" : "gray", children: [isEnabled ? "☑" : "☐", " "] }), _jsxs(Text, { dimColor: !isEnabled, children: [priorityConfig.emoji, " "] }), _jsx(Text, { bold: isEnabled, dimColor: !isEnabled, color: isCursor ? "cyan" : undefined, children: truncate(issue.title, 45) })] }), _jsxs(Box, { marginLeft: 5, children: [_jsxs(Text, { dimColor: !isEnabled, color: priorityConfig.color, children: ["[", issue.priority, "]"] }), effortEmoji && _jsxs(Text, { dimColor: !isEnabled, children: [" ", effortEmoji] }), issue.labels && issue.labels.length > 0 && (_jsxs(Text, { dimColor: true, children: [" ", "\uD83C\uDFF7\uFE0F ", issue.labels.slice(0, 2).join(", "), issue.labels.length > 2 && ` +${issue.labels.length - 2}`] }))] })] }, actualIndex));
                }) }), endIndex < issues.length && (_jsxs(Text, { dimColor: true, children: [" \u2193 ", issues.length - endIndex, " more below..."] })), _jsx(Box, { marginTop: 1, borderStyle: "round", borderColor: enabledCount > 0 ? "green" : "gray", paddingX: 1, children: enabledCount > 0 ? (_jsxs(Text, { color: "green", children: ["\uD83D\uDE80 Press 'c' to create ", enabledCount, " issue", enabledCount !== 1 ? "s" : "", " in Linear"] })) : (_jsx(Text, { color: "yellow", children: "\u26A0\uFE0F Enable at least one issue to create" })) })] }));
}
//# sourceMappingURL=IssueList.js.map