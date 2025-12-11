import { Gitlin } from "../../index.js";
import type { CommentData, ParsedIssue, CreateIssuesResult } from "../../types.js";
interface UseGitlinReturn {
    gitlin: Gitlin | null;
    error: string | null;
    isInitialized: boolean;
    initialize: () => void;
    fetchComments: (owner: string, repo: string, prNumber: number) => Promise<CommentData[]>;
    checkExistingTickets: (comments: CommentData[]) => Promise<CommentData[]>;
    parseComments: (comments: CommentData[], context: {
        owner: string;
        repo: string;
        prNumber?: number;
    }) => Promise<ParsedIssue[]>;
    createIssues: (issues: ParsedIssue[], prUrl?: string) => Promise<CreateIssuesResult>;
    getLabels: () => Promise<string[]>;
    verify: () => Promise<boolean>;
}
export declare function useGitlin(): UseGitlinReturn;
export {};
//# sourceMappingURL=useGitlin.d.ts.map