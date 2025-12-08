import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Box, Text, useInput } from "ink";
const VISIBLE_COUNT = 12;
export function CommentList({ comments, selectedIds: initialSelectedIds, onSubmit, }) {
    const [selectedIds, setSelectedIds] = useState(new Set(initialSelectedIds));
    const [cursorIndex, setCursorIndex] = useState(0);
    // Calculate visible window
    const startIndex = Math.max(0, Math.min(cursorIndex - Math.floor(VISIBLE_COUNT / 2), comments.length - VISIBLE_COUNT));
    const endIndex = Math.min(startIndex + VISIBLE_COUNT, comments.length);
    const visibleComments = comments.slice(startIndex, endIndex);
    useInput((input, key) => {
        if (key.upArrow || input === "k") {
            setCursorIndex((prev) => Math.max(0, prev - 1));
        }
        if (key.downArrow || input === "j") {
            setCursorIndex((prev) => Math.min(comments.length - 1, prev + 1));
        }
        if (input === " ") {
            const commentId = comments[cursorIndex].id;
            setSelectedIds((prev) => {
                const next = new Set(prev);
                if (next.has(commentId)) {
                    next.delete(commentId);
                }
                else {
                    next.add(commentId);
                }
                return next;
            });
        }
        if (input === "a") {
            setSelectedIds(new Set(comments.map((c) => c.id)));
        }
        if (input === "n") {
            setSelectedIds(new Set());
        }
        if (key.return) {
            onSubmit(selectedIds);
        }
    });
    const truncate = (text, maxLength) => {
        const singleLine = text.replace(/\n/g, " ").trim();
        if (singleLine.length <= maxLength)
            return singleLine;
        return singleLine.slice(0, maxLength - 3) + "...";
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, color: "cyan", children: "\uD83D\uDCAC Select Comments to Process" }), _jsxs(Text, { dimColor: true, children: [" ", "(", selectedIds.size, "/", comments.length, " selected)"] })] }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "\u2328\uFE0F [Space] Toggle \u2022 [a] All \u2022 [n] None \u2022 [Enter] Continue \u2022 [Esc] Back" }), _jsxs(Text, { dimColor: true, children: ["\uD83D\uDCDD Review \u2022 \uD83D\uDCAD Issue \u2022 ", _jsx(Text, { color: "blue", children: "\uD83C\uDFAB Has Linear ticket" })] }), comments.length > VISIBLE_COUNT && (_jsxs(Text, { dimColor: true, children: ["\u2191\u2193 Scroll to see all ", comments.length, " comments"] }))] }), startIndex > 0 && _jsxs(Text, { dimColor: true, children: [" \u2191 ", startIndex, " more above..."] }), _jsx(Box, { flexDirection: "column", children: visibleComments.map((comment, visibleIndex) => {
                    const actualIndex = startIndex + visibleIndex;
                    const isSelected = selectedIds.has(comment.id);
                    const isCursor = actualIndex === cursorIndex;
                    const typeEmoji = comment.type === "review" ? "📝" : "💭";
                    const hasTicket = comment.hasLinearTicket;
                    return (_jsxs(Box, { children: [_jsx(Text, { color: isCursor ? "cyan" : undefined, children: isCursor ? "▸ " : "  " }), _jsx(Text, { color: isSelected ? "green" : "gray", children: isSelected ? "☑" : "☐" }), _jsxs(Text, { color: isCursor ? "cyan" : undefined, children: [" ", _jsx(Text, { dimColor: !isSelected, children: typeEmoji }), hasTicket && _jsx(Text, { color: "blue", children: " \uD83C\uDFAB" }), " ", truncate(comment.body, hasTicket ? 50 : 55)] })] }, comment.id));
                }) }), endIndex < comments.length && (_jsxs(Text, { dimColor: true, children: [" \u2193 ", comments.length - endIndex, " more below..."] })), _jsx(Box, { marginTop: 1, borderStyle: "round", borderColor: "gray", paddingX: 1, children: _jsx(Text, { children: selectedIds.size === 0 ? (_jsx(Text, { color: "yellow", children: "\u26A0\uFE0F Select at least one comment" })) : (_jsxs(Text, { color: "green", children: ["\u2728 Press Enter to analyze ", selectedIds.size, " comment", selectedIds.size !== 1 ? "s" : "", " with AI"] })) }) })] }));
}
//# sourceMappingURL=CommentList.js.map