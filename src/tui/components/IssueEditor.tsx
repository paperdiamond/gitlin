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

type EditField = "title" | "description" | "priority" | "effort" | "labels";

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
  onCancel,
}: IssueEditorProps) {
  const [draft, setDraft] = useState<ParsedIssue>({ ...issue });
  const [field, setField] = useState<EditField>("title");

  useInput((input, key) => {
    if (key.escape) {
      onCancel();
    }
  });

  const handleTitleSubmit = (value: string) => {
    if (value.trim()) {
      setDraft((prev) => ({ ...prev, title: value.trim() }));
    }
    setField("description");
  };

  const handleDescriptionSubmit = (value: string) => {
    if (value.trim()) {
      setDraft((prev) => ({ ...prev, description: value.trim() }));
    }
    setField("priority");
  };

  const handlePrioritySelect = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      priority: value as ParsedIssue["priority"],
    }));
    setField("effort");
  };

  const handleEffortSelect = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      effort: value as ParsedIssue["effort"],
    }));
    setField("labels");
  };

  const handleLabelsSubmit = (values: string[]) => {
    setDraft((prev) => ({ ...prev, labels: values }));
    onSave(index, { ...draft, labels: values });
  };

  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + "...";
  };

  const labelOptions = availableLabels.slice(0, 30).map((label) => ({
    label: `🏷️  ${label}`,
    value: label,
  }));

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          ✏️ Edit Issue #{index + 1}
        </Text>
      </Box>

      <Box marginBottom={1}>
        <Text dimColor>⌨️ [Esc] Cancel • [Enter] Next field</Text>
      </Box>

      {/* Title */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color={field === "title" ? "cyan" : "gray"}>
          📌 Title:
        </Text>
        {field === "title" ? (
          <Box>
            <TextInput
              defaultValue={draft.title}
              onSubmit={handleTitleSubmit}
            />
          </Box>
        ) : (
          <Text dimColor> {truncate(draft.title, 60)}</Text>
        )}
      </Box>

      {/* Description */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color={field === "description" ? "cyan" : "gray"}>
          📝 Description:
        </Text>
        {field === "description" ? (
          <Box>
            <TextInput
              defaultValue={draft.description}
              onSubmit={handleDescriptionSubmit}
            />
          </Box>
        ) : (
          <Text dimColor>
            {"   "}
            {truncate(draft.description, 70)}
          </Text>
        )}
      </Box>

      {/* Priority */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color={field === "priority" ? "cyan" : "gray"}>
          🎯 Priority:
        </Text>
        {field === "priority" ? (
          <Select
            options={PRIORITY_OPTIONS}
            defaultValue={draft.priority}
            onChange={handlePrioritySelect}
          />
        ) : (
          <Text dimColor>
            {"   "}
            {PRIORITY_OPTIONS.find((p) => p.value === draft.priority)?.label ||
              draft.priority}
          </Text>
        )}
      </Box>

      {/* Effort */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color={field === "effort" ? "cyan" : "gray"}>
          ⏱️ Effort:
        </Text>
        {field === "effort" ? (
          <Select
            options={EFFORT_OPTIONS}
            defaultValue={draft.effort || "medium"}
            onChange={handleEffortSelect}
          />
        ) : (
          <Text dimColor>
            {"   "}
            {EFFORT_OPTIONS.find((e) => e.value === draft.effort)?.label ||
              draft.effort ||
              "medium"}
          </Text>
        )}
      </Box>

      {/* Labels */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color={field === "labels" ? "cyan" : "gray"}>
          🏷️ Labels:
        </Text>
        {field === "labels" ? (
          <Box flexDirection="column">
            {labelOptions.length > 0 ? (
              <>
                <Text dimColor>
                  Select labels (Space to toggle, Enter to save):
                </Text>
                {labelOptions.length > 10 && (
                  <Text dimColor>
                    ↑↓ Scroll to see all {labelOptions.length} labels
                  </Text>
                )}
                <MultiSelect
                  options={labelOptions}
                  defaultValue={draft.labels || []}
                  onSubmit={handleLabelsSubmit}
                  visibleOptionCount={10}
                />
              </>
            ) : (
              <Box flexDirection="column">
                <Text color="yellow">⚠️ No labels available</Text>
                <Box marginTop={1}>
                  <Text dimColor>Press Enter to save issue</Text>
                </Box>
              </Box>
            )}
          </Box>
        ) : (
          <Text dimColor>
            {"   "}
            {draft.labels && draft.labels.length > 0
              ? draft.labels.join(", ")
              : "(none)"}
          </Text>
        )}
      </Box>

      {field === "labels" && labelOptions.length === 0 && (
        <Box marginTop={1}>
          <Text
            color="green"
            // Handle enter to save when no labels available
          >
            💾 Press Enter to save issue
          </Text>
        </Box>
      )}
    </Box>
  );
}
