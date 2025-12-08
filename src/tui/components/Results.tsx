import React from "react";
import { Box, Text, useInput } from "ink";
import type { CreateIssuesResult } from "../../types.js";

interface ResultsProps {
  result: CreateIssuesResult;
  onRestart: () => void;
  onExit: () => void;
}

export function Results({ result, onRestart, onExit }: ResultsProps) {
  useInput((input) => {
    if (input === "r") {
      onRestart();
    }
    if (input === "q") {
      onExit();
    }
  });

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        {result.success ? (
          <Text bold color="green">
            🎉 Success!
          </Text>
        ) : (
          <Text bold color="yellow">
            ⚠️ Completed with some errors
          </Text>
        )}
      </Box>

      <Box marginBottom={1}>
        <Text>
          Created{" "}
          <Text bold color="green">
            {result.issues.length}
          </Text>{" "}
          issue{result.issues.length !== 1 ? "s" : ""} in Linear:
        </Text>
      </Box>

      <Box flexDirection="column" marginBottom={1} paddingLeft={1}>
        {result.issues.map((issue, index) => (
          <Box key={index} flexDirection="column" marginBottom={1}>
            <Box>
              <Text color="green">✅ </Text>
              <Text bold color="cyan">
                {issue.linearId}
              </Text>
              <Text> {issue.title}</Text>
            </Box>
            <Box paddingLeft={3}>
              <Text dimColor>🔗 {issue.url}</Text>
            </Box>
          </Box>
        ))}
      </Box>

      {result.errors.length > 0 && (
        <Box flexDirection="column" marginBottom={1}>
          <Text color="red" bold>
            ❌ Errors:
          </Text>
          {result.errors.map((error, index) => (
            <Box key={index} paddingLeft={2}>
              <Text color="red">• {error}</Text>
            </Box>
          ))}
        </Box>
      )}

      <Box
        marginTop={1}
        borderStyle="round"
        borderColor="cyan"
        paddingX={2}
        paddingY={1}
        flexDirection="column"
      >
        <Text bold>What's next?</Text>
        <Box marginTop={1}>
          <Text>
            [
            <Text color="cyan" bold>
              R
            </Text>
            ] Create more issues
          </Text>
        </Box>
        <Box>
          <Text>
            [
            <Text color="cyan" bold>
              Q
            </Text>
            ] Quit
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
