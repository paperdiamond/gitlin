import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import type { ParsedIssue } from "../../types.js";

interface IssueListProps {
  issues: ParsedIssue[];
  enabledIndices: Set<number>;
  onEdit: (index: number) => void;
  onToggle: (index: number) => void;
  onConfirm: () => void;
}

type InkColor = "red" | "yellow" | "blue" | "gray" | "green" | "cyan" | "white";

const PRIORITY_CONFIG: Record<string, { emoji: string; color: InkColor }> = {
  urgent: { emoji: "🔴", color: "red" },
  high: { emoji: "🟠", color: "yellow" },
  medium: { emoji: "🔵", color: "blue" },
  low: { emoji: "⚪", color: "gray" },
};

const EFFORT_EMOJI: Record<string, string> = {
  small: "🐇",
  medium: "🐕",
  large: "🐘",
};

const VISIBLE_COUNT = 8;

export function IssueList({
  issues,
  enabledIndices,
  onEdit,
  onToggle,
  onConfirm,
}: IssueListProps) {
  const [cursorIndex, setCursorIndex] = useState(0);
  const enabledCount = enabledIndices.size;

  // Calculate visible window
  const startIndex = Math.max(
    0,
    Math.min(
      cursorIndex - Math.floor(VISIBLE_COUNT / 2),
      issues.length - VISIBLE_COUNT,
    ),
  );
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

  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + "...";
  };

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          📋 Parsed Issues
        </Text>
        <Text dimColor>
          {" "}
          ({enabledCount}/{issues.length} enabled)
        </Text>
      </Box>

      <Box marginBottom={1} flexDirection="column">
        <Text dimColor>
          ⌨️ [Space/t] Toggle • [Enter/e] Edit • [c] Create • [Esc] Back
        </Text>
        {issues.length > VISIBLE_COUNT && (
          <Text dimColor>↑↓ Scroll to see all {issues.length} issues</Text>
        )}
      </Box>

      {startIndex > 0 && <Text dimColor> ↑ {startIndex} more above...</Text>}

      <Box flexDirection="column">
        {visibleIssues.map((issue, visibleIndex) => {
          const actualIndex = startIndex + visibleIndex;
          const isCursor = actualIndex === cursorIndex;
          const isEnabled = enabledIndices.has(actualIndex);
          const priorityConfig =
            PRIORITY_CONFIG[issue.priority.toLowerCase()] ||
            PRIORITY_CONFIG.medium;
          const effortEmoji = issue.effort
            ? EFFORT_EMOJI[issue.effort] || "📦"
            : "";

          return (
            <Box key={actualIndex} flexDirection="column" marginBottom={1}>
              <Box>
                <Text color={isCursor ? "cyan" : undefined}>
                  {isCursor ? "▸ " : "  "}
                </Text>
                <Text color={isEnabled ? "green" : "gray"}>
                  {isEnabled ? "☑" : "☐"}{" "}
                </Text>
                <Text dimColor={!isEnabled}>{priorityConfig.emoji} </Text>
                <Text
                  bold={isEnabled}
                  dimColor={!isEnabled}
                  color={isCursor ? "cyan" : undefined}
                >
                  {truncate(issue.title, 45)}
                </Text>
              </Box>
              <Box marginLeft={5}>
                <Text dimColor={!isEnabled} color={priorityConfig.color}>
                  [{issue.priority}]
                </Text>
                {effortEmoji && (
                  <Text dimColor={!isEnabled}> {effortEmoji}</Text>
                )}
                {issue.labels && issue.labels.length > 0 && (
                  <Text dimColor>
                    {" "}
                    🏷️ {issue.labels.slice(0, 2).join(", ")}
                    {issue.labels.length > 2 && ` +${issue.labels.length - 2}`}
                  </Text>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {endIndex < issues.length && (
        <Text dimColor> ↓ {issues.length - endIndex} more below...</Text>
      )}

      <Box
        marginTop={1}
        borderStyle="round"
        borderColor={enabledCount > 0 ? "green" : "gray"}
        paddingX={1}
      >
        {enabledCount > 0 ? (
          <Text color="green">
            🚀 Press 'c' to create {enabledCount} issue
            {enabledCount !== 1 ? "s" : ""} in Linear
          </Text>
        ) : (
          <Text color="yellow">⚠️ Enable at least one issue to create</Text>
        )}
      </Box>
    </Box>
  );
}
