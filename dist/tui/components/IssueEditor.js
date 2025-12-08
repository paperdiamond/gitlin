import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Box, Text, useInput } from "ink";
import { TextInput, Select, MultiSelect } from "@inkjs/ui";
const PRIORITY_OPTIONS = [
    { label: "🔴 Urgent - Critical, drop everything", value: "urgent" },
    { label: "🟠 High - Important, do soon", value: "high" },
    { label: "🔵 Medium - Normal priority", value: "medium" },
    { label: "⚪ Low - Nice to have", value: "low" },
];
const EFFORT_OPTIONS = [
    { label: "🐇 Small - Quick win (1-2 hours)", value: "small" },
    { label: "🐕 Medium - Half day to day", value: "medium" },
    { label: "🐘 Large - Multiple days", value: "large" },
];
export function IssueEditor({ issue, index, availableLabels, onSave, onCancel, }) {
    const [draft, setDraft] = useState({ ...issue });
    const [field, setField] = useState("title");
    useInput((input, key) => {
        if (key.escape) {
            onCancel();
        }
    });
    const handleTitleSubmit = (value) => {
        if (value.trim()) {
            setDraft((prev) => ({ ...prev, title: value.trim() }));
        }
        setField("description");
    };
    const handleDescriptionSubmit = (value) => {
        if (value.trim()) {
            setDraft((prev) => ({ ...prev, description: value.trim() }));
        }
        setField("priority");
    };
    const handlePrioritySelect = (value) => {
        setDraft((prev) => ({
            ...prev,
            priority: value,
        }));
        setField("effort");
    };
    const handleEffortSelect = (value) => {
        setDraft((prev) => ({
            ...prev,
            effort: value,
        }));
        setField("labels");
    };
    const handleLabelsSubmit = (values) => {
        setDraft((prev) => ({ ...prev, labels: values }));
        onSave(index, { ...draft, labels: values });
    };
    const truncate = (text, maxLength) => {
        if (text.length <= maxLength)
            return text;
        return text.slice(0, maxLength - 3) + "...";
    };
    const labelOptions = availableLabels.slice(0, 30).map((label) => ({
        label: `🏷️  ${label}`,
        value: label,
    }));
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { bold: true, color: "cyan", children: ["\u270F\uFE0F Edit Issue #", index + 1] }) }), _jsx(Box, { marginBottom: 1, children: _jsx(Text, { dimColor: true, children: "\u2328\uFE0F [Esc] Cancel \u2022 [Enter] Next field" }) }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { bold: true, color: field === "title" ? "cyan" : "gray", children: "\uD83D\uDCCC Title:" }), field === "title" ? (_jsx(Box, { children: _jsx(TextInput, { defaultValue: draft.title, onSubmit: handleTitleSubmit }) })) : (_jsxs(Text, { dimColor: true, children: [" ", truncate(draft.title, 60)] }))] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { bold: true, color: field === "description" ? "cyan" : "gray", children: "\uD83D\uDCDD Description:" }), field === "description" ? (_jsx(Box, { children: _jsx(TextInput, { defaultValue: draft.description, onSubmit: handleDescriptionSubmit }) })) : (_jsxs(Text, { dimColor: true, children: ["   ", truncate(draft.description, 70)] }))] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { bold: true, color: field === "priority" ? "cyan" : "gray", children: "\uD83C\uDFAF Priority:" }), field === "priority" ? (_jsx(Select, { options: PRIORITY_OPTIONS, defaultValue: draft.priority, onChange: handlePrioritySelect })) : (_jsxs(Text, { dimColor: true, children: ["   ", PRIORITY_OPTIONS.find((p) => p.value === draft.priority)?.label ||
                                draft.priority] }))] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { bold: true, color: field === "effort" ? "cyan" : "gray", children: "\u23F1\uFE0F Effort:" }), field === "effort" ? (_jsx(Select, { options: EFFORT_OPTIONS, defaultValue: draft.effort || "medium", onChange: handleEffortSelect })) : (_jsxs(Text, { dimColor: true, children: ["   ", EFFORT_OPTIONS.find((e) => e.value === draft.effort)?.label ||
                                draft.effort ||
                                "medium"] }))] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { bold: true, color: field === "labels" ? "cyan" : "gray", children: "\uD83C\uDFF7\uFE0F Labels:" }), field === "labels" ? (_jsx(Box, { flexDirection: "column", children: labelOptions.length > 0 ? (_jsxs(_Fragment, { children: [_jsx(Text, { dimColor: true, children: "Select labels (Space to toggle, Enter to save):" }), labelOptions.length > 10 && (_jsxs(Text, { dimColor: true, children: ["\u2191\u2193 Scroll to see all ", labelOptions.length, " labels"] })), _jsx(MultiSelect, { options: labelOptions, defaultValue: draft.labels || [], onSubmit: handleLabelsSubmit, visibleOptionCount: 10 })] })) : (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "yellow", children: "\u26A0\uFE0F No labels available" }), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "Press Enter to save issue" }) })] })) })) : (_jsxs(Text, { dimColor: true, children: ["   ", draft.labels && draft.labels.length > 0
                                ? draft.labels.join(", ")
                                : "(none)"] }))] }), field === "labels" && labelOptions.length === 0 && (_jsx(Box, { marginTop: 1, children: _jsx(Text, { color: "green", children: "\uD83D\uDCBE Press Enter to save issue" }) }))] }));
}
//# sourceMappingURL=IssueEditor.js.map