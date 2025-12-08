import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text, useInput } from "ink";
const PRIORITY_EMOJI = {
    urgent: "🔴",
    high: "🟠",
    medium: "🔵",
    low: "⚪",
};
export function Confirmation({ issues, onConfirm, onCancel, }) {
    useInput((input, key) => {
        if (input === "y" || input === "Y") {
            onConfirm();
        }
        if (input === "n" || input === "N" || key.escape) {
            onCancel();
        }
    });
    const truncate = (text, maxLength) => {
        if (text.length <= maxLength)
            return text;
        return text.slice(0, maxLength - 3) + "...";
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Box, { marginBottom: 1, children: _jsx(Text, { bold: true, color: "cyan", children: "\uD83D\uDE80 Ready to Create Issues" }) }), _jsx(Box, { marginBottom: 1, children: _jsxs(Text, { children: ["You're about to create", " ", _jsx(Text, { bold: true, color: "green", children: issues.length }), " ", "issue", issues.length !== 1 ? "s" : "", " in Linear:"] }) }), _jsx(Box, { flexDirection: "column", marginBottom: 1, paddingLeft: 2, children: issues.map((issue, index) => {
                    const emoji = PRIORITY_EMOJI[issue.priority.toLowerCase()] || "🔵";
                    return (_jsx(Box, { children: _jsxs(Text, { children: [emoji, " ", truncate(issue.title, 50)] }) }, index));
                }) }), _jsxs(Box, { marginTop: 1, borderStyle: "round", borderColor: "yellow", paddingX: 2, paddingY: 1, flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Create these issues?" }), _jsx(Box, { marginTop: 1, children: _jsxs(Text, { children: ["Press [", _jsx(Text, { color: "green", bold: true, children: "Y" }), "] Yes, create them"] }) }), _jsx(Box, { children: _jsxs(Text, { children: ["Press [", _jsx(Text, { color: "red", bold: true, children: "N" }), "] No, go back"] }) })] })] }));
}
//# sourceMappingURL=Confirmation.js.map