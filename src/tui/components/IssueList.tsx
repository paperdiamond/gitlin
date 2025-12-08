import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import type { ParsedIssue } from "../../types.js";

interface IssueListProps {
  issues: ParsedIssue[];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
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
  onEdit,
  onDelete,
  onConfirm,
}: IssueListProps) {
  const [cursorIndex, setCursorIndex] = useState(0);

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
        <Text dimColor> ({issues.length} issues ready)</Text>
      </Box>

      <Box marginBottom={1} flexDirection="column">
        <Text dimColor>
          ⌨️ [Enter/e] Edit • [d] Delete • [c] Create All • [Esc] Back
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
                <Text>{priorityConfig.emoji} </Text>
                <Text bold color={isCursor ? "cyan" : undefined}>
                  {truncate(issue.title, 50)}
                </Text>
              </Box>
              <Box marginLeft={4}>
                <Text color={priorityConfig.color}>[{issue.priority}]</Text>
                {effortEmoji && <Text> {effortEmoji}</Text>}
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

      <Box marginTop={1} borderStyle="round" borderColor="green" paddingX={1}>
        <Text color="green">
          🚀 Press 'c' to create {issues.length} issue
          {issues.length !== 1 ? "s" : ""} in Linear
        </Text>
      </Box>
    </Box>
  );
}
