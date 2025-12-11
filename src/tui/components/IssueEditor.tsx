import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { TextInput, Select, MultiSelect } from "@inkjs/ui";
import type { ParsedIssue } from "../../types.js";

interface IssueEditorProps {
  issue: ParsedIssue;
  index: number;
  availableLabels: string[];
  onSave: (index: number, issue: ParsedIssue) => void;
  onCancel: () => void;
}

type FieldName = "title" | "description" | "priority" | "effort" | "labels";

const FIELDS: FieldName[] = [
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

export function IssueEditor({
  issue,
  index,
  availableLabels,
  onSave,
}: IssueEditorProps) {
  const [draft, setDraft] = useState<ParsedIssue>({ ...issue });
  const [fieldIndex, setFieldIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  useInput(
    (input, key) => {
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
    },
    { isActive: true },
  );

  const handleTextSubmit = (field: "title" | "description", value: string) => {
    if (value.trim()) {
      setDraft((prev) => ({ ...prev, [field]: value.trim() }));
    }
    setIsEditing(false);
  };

  const handlePrioritySelect = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      priority: value as ParsedIssue["priority"],
    }));
    setIsEditing(false);
  };

  const handleEffortSelect = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      effort: value as ParsedIssue["effort"],
    }));
    setIsEditing(false);
  };

  const handleLabelsSubmit = (values: string[]) => {
    setDraft((prev) => ({ ...prev, labels: values }));
    setIsEditing(false);
  };

  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + "...";
  };

  const labelOptions = availableLabels.slice(0, 30).map((label) => ({
    label: `🏷️  ${label}`,
    value: label,
  }));

  const renderField = (field: FieldName, isCurrent: boolean) => {
    const isActive = isCurrent && isEditing;

    switch (field) {
      case "title":
        return (
          <Box flexDirection="column" marginBottom={1}>
            <Box>
              <Text color={isCurrent ? "cyan" : "gray"}>
                {isCurrent ? "▸ " : "  "}
              </Text>
              <Text bold color={isCurrent ? "cyan" : "gray"}>
                📌 Title:
              </Text>
            </Box>
            {isActive ? (
              <Box marginLeft={3}>
                <TextInput
                  defaultValue={draft.title}
                  onSubmit={(v) => handleTextSubmit("title", v)}
                />
              </Box>
            ) : (
              <Text dimColor={!isCurrent}>
                {"   "}
                {truncate(draft.title, 60)}
              </Text>
            )}
          </Box>
        );

      case "description":
        return (
          <Box flexDirection="column" marginBottom={1}>
            <Box>
              <Text color={isCurrent ? "cyan" : "gray"}>
                {isCurrent ? "▸ " : "  "}
              </Text>
              <Text bold color={isCurrent ? "cyan" : "gray"}>
                📝 Description:
              </Text>
            </Box>
            {isActive ? (
              <Box marginLeft={3}>
                <TextInput
                  defaultValue={draft.description}
                  onSubmit={(v) => handleTextSubmit("description", v)}
                />
              </Box>
            ) : (
              <Text dimColor={!isCurrent}>
                {"   "}
                {truncate(draft.description, 60)}
              </Text>
            )}
          </Box>
        );

      case "priority":
        return (
          <Box flexDirection="column" marginBottom={1}>
            <Box>
              <Text color={isCurrent ? "cyan" : "gray"}>
                {isCurrent ? "▸ " : "  "}
              </Text>
              <Text bold color={isCurrent ? "cyan" : "gray"}>
                🎯 Priority:
              </Text>
            </Box>
            {isActive ? (
              <Box marginLeft={3}>
                <Select
                  options={PRIORITY_OPTIONS}
                  defaultValue={draft.priority}
                  onChange={handlePrioritySelect}
                />
              </Box>
            ) : (
              <Text dimColor={!isCurrent}>
                {"   "}
                {PRIORITY_OPTIONS.find((p) => p.value === draft.priority)
                  ?.label || draft.priority}
              </Text>
            )}
          </Box>
        );

      case "effort":
        return (
          <Box flexDirection="column" marginBottom={1}>
            <Box>
              <Text color={isCurrent ? "cyan" : "gray"}>
                {isCurrent ? "▸ " : "  "}
              </Text>
              <Text bold color={isCurrent ? "cyan" : "gray"}>
                ⏱️ Effort:
              </Text>
            </Box>
            {isActive ? (
              <Box marginLeft={3}>
                <Select
                  options={EFFORT_OPTIONS}
                  defaultValue={draft.effort || "medium"}
                  onChange={handleEffortSelect}
                />
              </Box>
            ) : (
              <Text dimColor={!isCurrent}>
                {"   "}
                {EFFORT_OPTIONS.find((e) => e.value === draft.effort)?.label ||
                  draft.effort ||
                  "medium"}
              </Text>
            )}
          </Box>
        );

      case "labels":
        return (
          <Box flexDirection="column" marginBottom={1}>
            <Box>
              <Text color={isCurrent ? "cyan" : "gray"}>
                {isCurrent ? "▸ " : "  "}
              </Text>
              <Text bold color={isCurrent ? "cyan" : "gray"}>
                🏷️ Labels:
              </Text>
            </Box>
            {isActive ? (
              <Box flexDirection="column" marginLeft={3}>
                {labelOptions.length > 0 ? (
                  <>
                    <Text dimColor>Space to toggle, Enter to confirm:</Text>
                    <MultiSelect
                      options={labelOptions}
                      defaultValue={draft.labels || []}
                      onSubmit={handleLabelsSubmit}
                      visibleOptionCount={8}
                    />
                  </>
                ) : (
                  <Box>
                    <Text color="yellow">No labels available</Text>
                  </Box>
                )}
              </Box>
            ) : (
              <Text dimColor={!isCurrent}>
                {"   "}
                {draft.labels && draft.labels.length > 0
                  ? draft.labels.slice(0, 3).join(", ") +
                    (draft.labels.length > 3
                      ? ` +${draft.labels.length - 3}`
                      : "")
                  : "(none)"}
              </Text>
            )}
          </Box>
        );
    }
  };

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          ✏️ Edit Issue #{index + 1}
        </Text>
      </Box>

      <Box marginBottom={1} flexDirection="column">
        <Text dimColor>
          ⌨️ [↑↓] Navigate • [Enter/e] Edit field • [s] Save • [Esc] Save & back
        </Text>
        {isEditing && (
          <Text color="yellow">
            📝 Editing - Press Enter to confirm, Esc to cancel
          </Text>
        )}
      </Box>

      {FIELDS.map((field, idx) => (
        <Box key={field}>{renderField(field, idx === fieldIndex)}</Box>
      ))}

      <Box
        marginTop={1}
        borderStyle="round"
        borderColor="green"
        paddingX={2}
        paddingY={1}
      >
        <Text color="green">💾 Press 's' to save changes</Text>
      </Box>
    </Box>
  );
}
