import React from "react";
import { Box, Text, useInput } from "ink";
import type { ParsedIssue } from "../../types.js";

interface ConfirmationProps {
  issues: ParsedIssue[];
  onConfirm: () => void;
  onCancel: () => void;
}

const PRIORITY_EMOJI: Record<string, string> = {
  urgent: "🔴",
  high: "🟠",
  medium: "🔵",
  low: "⚪",
};

export function Confirmation({
  issues,
  onConfirm,
  onCancel,
}: ConfirmationProps) {
  useInput((input, key) => {
    if (input === "y" || input === "Y") {
      onConfirm();
    }
    if (input === "n" || input === "N" || key.escape) {
      onCancel();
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
          🚀 Ready to Create Issues
        </Text>
      </Box>

      <Box marginBottom={1}>
        <Text>
          You're about to create{" "}
          <Text bold color="green">
            {issues.length}
          </Text>{" "}
          issue{issues.length !== 1 ? "s" : ""} in Linear:
        </Text>
      </Box>

      <Box flexDirection="column" marginBottom={1} paddingLeft={2}>
        {issues.map((issue, index) => {
          const emoji = PRIORITY_EMOJI[issue.priority.toLowerCase()] || "🔵";
          return (
            <Box key={index}>
              <Text>
                {emoji} {truncate(issue.title, 50)}
              </Text>
            </Box>
          );
        })}
      </Box>

      <Box
        marginTop={1}
        borderStyle="round"
        borderColor="yellow"
        paddingX={2}
        paddingY={1}
        flexDirection="column"
      >
        <Text bold>Create these issues?</Text>
        <Box marginTop={1}>
          <Text>
            Press [
            <Text color="green" bold>
              Y
            </Text>
            ] Yes, create them
          </Text>
        </Box>
        <Box>
          <Text>
            Press [
            <Text color="red" bold>
              N
            </Text>
            ] No, go back
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
