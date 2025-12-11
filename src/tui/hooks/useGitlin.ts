import { useState, useCallback } from "react";
import { Gitlin } from "../../index.js";
import { loadConfig } from "../utils/config-loader.js";
import type {
  CommentData,
  ParsedIssue,
  CreateIssuesResult,
} from "../../types.js";

interface UseGitlinReturn {
  gitlin: Gitlin | null;
  error: string | null;
  isInitialized: boolean;
  initialize: () => void;
  fetchComments: (
    owner: string,
    repo: string,
    prNumber: number,
  ) => Promise<CommentData[]>;
  checkExistingTickets: (comments: CommentData[]) => Promise<CommentData[]>;
  parseComments: (
    comments: CommentData[],
    context: { owner: string; repo: string; prNumber?: number },
  ) => Promise<ParsedIssue[]>;
  createIssues: (
    issues: ParsedIssue[],
    prUrl?: string,
  ) => Promise<CreateIssuesResult>;
  getLabels: () => Promise<string[]>;
  verify: () => Promise<boolean>;
}

export function useGitlin(): UseGitlinReturn {
  const [gitlin, setGitlin] = useState<Gitlin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const initialize = useCallback(() => {
    try {
      const config = loadConfig();
      const instance = new Gitlin(config);
      setGitlin(instance);
      setIsInitialized(true);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setIsInitialized(false);
    }
  }, []);

  const fetchComments = useCallback(
    async (owner: string, repo: string, prNumber: number) => {
      if (!gitlin) throw new Error("Gitlin not initialized");
      return gitlin.fetchAllPRComments(owner, repo, prNumber);
    },
    [gitlin],
  );

  const checkExistingTickets = useCallback(
    async (comments: CommentData[]) => {
      if (!gitlin) throw new Error("Gitlin not initialized");
      return gitlin.checkExistingTickets(comments);
    },
    [gitlin],
  );

  const parseComments = useCallback(
    async (
      comments: CommentData[],
      context: { owner: string; repo: string; prNumber?: number },
    ) => {
      if (!gitlin) throw new Error("Gitlin not initialized");
      return gitlin.parseSelectedComments(comments, context);
    },
    [gitlin],
  );

  const createIssues = useCallback(
    async (issues: ParsedIssue[], prUrl?: string) => {
      if (!gitlin) throw new Error("Gitlin not initialized");
      return gitlin.createIssues(issues, prUrl);
    },
    [gitlin],
  );

  const getLabels = useCallback(async () => {
    if (!gitlin) throw new Error("Gitlin not initialized");
    return gitlin.getAvailableLabels();
  }, [gitlin]);

  const verify = useCallback(async () => {
    if (!gitlin) throw new Error("Gitlin not initialized");
    return gitlin.verify();
  }, [gitlin]);

  return {
    gitlin,
    error,
    isInitialized,
    initialize,
    fetchComments,
    checkExistingTickets,
    parseComments,
    createIssues,
    getLabels,
    verify,
  };
}
