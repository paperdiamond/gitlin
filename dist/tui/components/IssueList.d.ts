import type { ParsedIssue } from "../../types.js";
interface IssueListProps {
    issues: ParsedIssue[];
    onEdit: (index: number) => void;
    onDelete: (index: number) => void;
    onConfirm: () => void;
}
export declare function IssueList({ issues, onEdit, onDelete, onConfirm, }: IssueListProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=IssueList.d.ts.map