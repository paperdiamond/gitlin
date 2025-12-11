import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import type { CommentData } from "../../types.js";

interface CommentListProps {
  comments: CommentData[];
  selectedIds: Set<number>;
  onSubmit: (selectedIds: Set<number>) => void;
}

const VISIBLE_COUNT = 12;

export function CommentList({
  comments,
  selectedIds: initialSelectedIds,
  onSubmit,
}: CommentListProps) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    new Set(initialSelectedIds),
  );
  const [cursorIndex, setCursorIndex] = useState(0);

  // Calculate visible window
  const startIndex = Math.max(
    0,
    Math.min(
      cursorIndex - Math.floor(VISIBLE_COUNT / 2),
      comments.length - VISIBLE_COUNT,
    ),
  );
  const endIndex = Math.min(startIndex + VISIBLE_COUNT, comments.length);
  const visibleComments = comments.slice(startIndex, endIndex);

  useInput((input, key) => {
    if (key.upArrow || input === "k") {
      setCursorIndex((prev) => Math.max(0, prev - 1));
    }
    if (key.downArrow || input === "j") {
      setCursorIndex((prev) => Math.min(comments.length - 1, prev + 1));
    }
    if (input === " ") {
      const commentId = comments[cursorIndex].id;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(commentId)) {
          next.delete(commentId);
        } else {
          next.add(commentId);
        }
        return next;
      });
    }
    if (input === "a") {
      setSelectedIds(new Set(comments.map((c) => c.id)));
    }
    if (input === "n") {
      setSelectedIds(new Set());
    }
    if (key.return) {
      onSubmit(selectedIds);
    }
  });

  const truncate = (text: string, maxLength: number) => {
    const singleLine = text.replace(/\n/g, " ").trim();
    if (singleLine.length <= maxLength) return singleLine;
    return singleLine.slice(0, maxLength - 3) + "...";
  };

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          💬 Select Comments to Process
        </Text>
        <Text dimColor>
          {" "}
          ({selectedIds.size}/{comments.length} selected)
        </Text>
      </Box>

      <Box marginBottom={1} flexDirection="column">
        <Text dimColor>
          ⌨️ [Space] Toggle • [a] All • [n] None • [Enter] Continue • [Esc] Back
        </Text>
        <Text dimColor>
          📝 Review • 💭 Issue • <Text color="blue">🎫 Has Linear ticket</Text>
        </Text>
        {comments.length > VISIBLE_COUNT && (
          <Text dimColor>↑↓ Scroll to see all {comments.length} comments</Text>
        )}
      </Box>

      {startIndex > 0 && <Text dimColor> ↑ {startIndex} more above...</Text>}

      <Box flexDirection="column">
        {visibleComments.map((comment, visibleIndex) => {
          const actualIndex = startIndex + visibleIndex;
          const isSelected = selectedIds.has(comment.id);
          const isCursor = actualIndex === cursorIndex;
          const typeEmoji = comment.type === "review" ? "📝" : "💭";
          const hasTicket = comment.hasLinearTicket;

          return (
            <Box key={comment.id}>
              <Text color={isCursor ? "cyan" : undefined}>
                {isCursor ? "▸ " : "  "}
              </Text>
              <Text color={isSelected ? "green" : "gray"}>
                {isSelected ? "☑" : "☐"}
              </Text>
              <Text color={isCursor ? "cyan" : undefined}>
                {" "}
                <Text dimColor={!isSelected}>{typeEmoji}</Text>
                {hasTicket && <Text color="blue"> 🎫</Text>}{" "}
                {truncate(comment.body, hasTicket ? 50 : 55)}
              </Text>
            </Box>
          );
        })}
      </Box>

      {endIndex < comments.length && (
        <Text dimColor> ↓ {comments.length - endIndex} more below...</Text>
      )}

      <Box marginTop={1} borderStyle="round" borderColor="gray" paddingX={1}>
        <Text>
          {selectedIds.size === 0 ? (
            <Text color="yellow">⚠️ Select at least one comment</Text>
          ) : (
            <Text color="green">
              ✨ Press Enter to analyze {selectedIds.size} comment
              {selectedIds.size !== 1 ? "s" : ""} with AI
            </Text>
          )}
        </Text>
      </Box>
    </Box>
  );
}
