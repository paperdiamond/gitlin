import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text, useInput } from "ink";
export function Results({ result, onRestart, onExit }) {
    useInput((input) => {
        if (input === "r") {
            onRestart();
        }
        if (input === "q") {
            onExit();
        }
    });
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Box, { marginBottom: 1, children: result.success ? (_jsx(Text, { bold: true, color: "green", children: "\uD83C\uDF89 Success!" })) : (_jsx(Text, { bold: true, color: "yellow", children: "\u26A0\uFE0F Completed with some errors" })) }), _jsx(Box, { marginBottom: 1, children: _jsxs(Text, { children: ["Created", " ", _jsx(Text, { bold: true, color: "green", children: result.issues.length }), " ", "issue", result.issues.length !== 1 ? "s" : "", " in Linear:"] }) }), _jsx(Box, { flexDirection: "column", marginBottom: 1, paddingLeft: 1, children: result.issues.map((issue, index) => (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: "green", children: "\u2705 " }), _jsx(Text, { bold: true, color: "cyan", children: issue.linearId }), _jsxs(Text, { children: [" ", issue.title] })] }), _jsx(Box, { paddingLeft: 3, children: _jsxs(Text, { dimColor: true, children: ["\uD83D\uDD17 ", issue.url] }) })] }, index))) }), result.errors.length > 0 && (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { color: "red", bold: true, children: "\u274C Errors:" }), result.errors.map((error, index) => (_jsx(Box, { paddingLeft: 2, children: _jsxs(Text, { color: "red", children: ["\u2022 ", error] }) }, index)))] })), _jsxs(Box, { marginTop: 1, borderStyle: "round", borderColor: "cyan", paddingX: 2, paddingY: 1, flexDirection: "column", children: [_jsx(Text, { bold: true, children: "What's next?" }), _jsx(Box, { marginTop: 1, children: _jsxs(Text, { children: ["[", _jsx(Text, { color: "cyan", bold: true, children: "R" }), "] Create more issues"] }) }), _jsx(Box, { children: _jsxs(Text, { children: ["[", _jsx(Text, { color: "cyan", bold: true, children: "Q" }), "] Quit"] }) })] })] }));
}
//# sourceMappingURL=Results.js.map