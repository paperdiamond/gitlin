import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Box, Text, useInput } from "ink";
import { TextInput, Select, MultiSelect } from "@inkjs/ui";
const FIELDS = [
    "title",
    "description",
    "priority",
    "effort",
    "labels",
];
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
    const [fieldIndex, setFieldIndex] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const currentField = FIELDS[fieldIndex];
    useInput((input, key) => {
        if (isEditing) {
            // In edit mode, only escape exits edit mode
            if (key.escape) {
                setIsEditing(false);
            }
            return;
        }
        // Navigation mode
        if (key.upArrow || input === "k") {
            setFieldIndex((prev) => Math.max(0, prev - 1));
        }
        if (key.downArrow || input === "j") {
            setFieldIndex((prev) => Math.min(FIELDS.length - 1, prev + 1));
        }
        if (key.return || input === "e") {
            setIsEditing(true);
        }
        if (input === "s") {
            onSave(index, draft);
        }
        if (key.escape) {
            // Save changes when escaping
            onSave(index, draft);
        }
    }, { isActive: true });
    const handleTextSubmit = (field, value) => {
        if (value.trim()) {
            setDraft((prev) => ({ ...prev, [field]: value.trim() }));
        }
        setIsEditing(false);
    };
    const handlePrioritySelect = (value) => {
        setDraft((prev) => ({
            ...prev,
            priority: value,
        }));
        setIsEditing(false);
    };
    const handleEffortSelect = (value) => {
        setDraft((prev) => ({
            ...prev,
            effort: value,
        }));
        setIsEditing(false);
    };
    const handleLabelsSubmit = (values) => {
        setDraft((prev) => ({ ...prev, labels: values }));
        setIsEditing(false);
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
    const renderField = (field, isCurrent) => {
        const isActive = isCurrent && isEditing;
        switch (field) {
            case "title":
                return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCurrent ? "cyan" : "gray", children: isCurrent ? "▸ " : "  " }), _jsx(Text, { bold: true, color: isCurrent ? "cyan" : "gray", children: "\uD83D\uDCCC Title:" })] }), isActive ? (_jsx(Box, { marginLeft: 3, children: _jsx(TextInput, { defaultValue: draft.title, onSubmit: (v) => handleTextSubmit("title", v) }) })) : (_jsxs(Text, { dimColor: !isCurrent, children: ["   ", truncate(draft.title, 60)] }))] }));
            case "description":
                return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCurrent ? "cyan" : "gray", children: isCurrent ? "▸ " : "  " }), _jsx(Text, { bold: true, color: isCurrent ? "cyan" : "gray", children: "\uD83D\uDCDD Description:" })] }), isActive ? (_jsx(Box, { marginLeft: 3, children: _jsx(TextInput, { defaultValue: draft.description, onSubmit: (v) => handleTextSubmit("description", v) }) })) : (_jsxs(Text, { dimColor: !isCurrent, children: ["   ", truncate(draft.description, 60)] }))] }));
            case "priority":
                return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCurrent ? "cyan" : "gray", children: isCurrent ? "▸ " : "  " }), _jsx(Text, { bold: true, color: isCurrent ? "cyan" : "gray", children: "\uD83C\uDFAF Priority:" })] }), isActive ? (_jsx(Box, { marginLeft: 3, children: _jsx(Select, { options: PRIORITY_OPTIONS, defaultValue: draft.priority, onChange: handlePrioritySelect }) })) : (_jsxs(Text, { dimColor: !isCurrent, children: ["   ", PRIORITY_OPTIONS.find((p) => p.value === draft.priority)
                                    ?.label || draft.priority] }))] }));
            case "effort":
                return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCurrent ? "cyan" : "gray", children: isCurrent ? "▸ " : "  " }), _jsx(Text, { bold: true, color: isCurrent ? "cyan" : "gray", children: "\u23F1\uFE0F Effort:" })] }), isActive ? (_jsx(Box, { marginLeft: 3, children: _jsx(Select, { options: EFFORT_OPTIONS, defaultValue: draft.effort || "medium", onChange: handleEffortSelect }) })) : (_jsxs(Text, { dimColor: !isCurrent, children: ["   ", EFFORT_OPTIONS.find((e) => e.value === draft.effort)?.label ||
                                    draft.effort ||
                                    "medium"] }))] }));
            case "labels":
                return (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Box, { children: [_jsx(Text, { color: isCurrent ? "cyan" : "gray", children: isCurrent ? "▸ " : "  " }), _jsx(Text, { bold: true, color: isCurrent ? "cyan" : "gray", children: "\uD83C\uDFF7\uFE0F Labels:" })] }), isActive ? (_jsx(Box, { flexDirection: "column", marginLeft: 3, children: labelOptions.length > 0 ? (_jsxs(_Fragment, { children: [_jsx(Text, { dimColor: true, children: "Space to toggle, Enter to confirm:" }), _jsx(MultiSelect, { options: labelOptions, defaultValue: draft.labels || [], onSubmit: handleLabelsSubmit, visibleOptionCount: 8 })] })) : (_jsx(Box, { children: _jsx(Text, { color: "yellow", children: "No labels available" }) })) })) : (_jsxs(Text, { dimColor: !isCurrent, children: ["   ", draft.labels && draft.labels.length > 0
                                    ? draft.labels.slice(0, 3).join(", ") +
                                        (draft.labels.length > 3
                                            ? ` +${draft.labels.length - 3}`
                                            : "")
                                    : "(none)"] }))] }));
        }
    };
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { bold: true, color: "cyan", children: ["\u270F\uFE0F Edit Issue #", index + 1] }) }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "\u2328\uFE0F [\u2191\u2193] Navigate \u2022 [Enter/e] Edit field \u2022 [s] Save \u2022 [Esc] Save & back" }), isEditing && (_jsx(Text, { color: "yellow", children: "\uD83D\uDCDD Editing - Press Enter to confirm, Esc to cancel" }))] }), FIELDS.map((field, idx) => (_jsx(Box, { children: renderField(field, idx === fieldIndex) }, field))), _jsx(Box, { marginTop: 1, borderStyle: "round", borderColor: "green", paddingX: 2, paddingY: 1, children: _jsx(Text, { color: "green", children: "\uD83D\uDCBE Press 's' to save changes" }) })] }));
}
//# sourceMappingURL=IssueEditor.js.map