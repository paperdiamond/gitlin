import { GitHubContext, GitlinConfig, CommentData } from "./types.js";
/**
 * Main gitlin bot
 */
export declare class Gitlin {
    private config;
    private aiParser;
    private linearClient;
    private octokit;
    constructor(config: GitlinConfig);
    /**
     * Fetch all comments on a PR (both issue comments and review comments)
     * Filters out resolved review comment threads
     * Public for TUI usage
     */
    fetchAllPRComments(owner: string, repo: string, prNumber: number): Promise<CommentData[]>;
    /**
     * Check if this PR has already been processed to avoid duplicates
     */
    private isPRProcessed;
    /**
     * Process a GitHub comment and create Linear issues
     */
    processComment(context: GitHubContext): Promise<string>;
    /**
     * Post a comment on GitHub PR or issue
     */
    postComment(owner: string, repo: string, issueNumber: number, body: string): Promise<void>;
    /**
     * Verify all API connections
     */
    verify(): Promise<boolean>;
    /**
     * Add a reaction to a comment (for status updates)
     */
    addReaction(owner: string, repo: string, commentId: number, reaction: "+1" | "-1" | "laugh" | "confused" | "heart" | "hooray" | "rocket" | "eyes"): Promise<void>;
    /**
     * Parse selected comments into issues using AI
     * For TUI usage - allows parsing a subset of comments
     */
    parseSelectedComments(comments: CommentData[], context: {
        owner: string;
        repo: string;
        prNumber?: number;
    }): Promise<{
        title: string;
        description: string;
        priority: "urgent" | "high" | "medium" | "low";
        effort?: "medium" | "small" | "large" | undefined;
        labels?: string[] | undefined;
        assignee?: string | undefined;
        dependencies?: number[] | undefined;
    }[]>;
    /**
     * Get available Linear labels for the TUI
     */
    getAvailableLabels(): Promise<string[]>;
    /**
     * Create issues in Linear - exposed for TUI
     */
    createIssues(issues: import("./types.js").ParsedIssue[], prUrl?: string): Promise<import("./types.js").CreateIssuesResult>;
    /**
     * Check which comments already have Linear tickets
     * Returns comments with hasLinearTicket and linearUrl populated
     */
    checkExistingTickets(comments: CommentData[]): Promise<CommentData[]>;
}
/**
 * Main entry point for GitHub Action
 */
export declare function main(): Promise<void>;
//# sourceMappingURL=index.d.ts.map