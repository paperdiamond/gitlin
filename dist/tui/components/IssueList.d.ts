import type { ParsedIssue } from "../../types.js";
interface IssueListProps {
    issues: ParsedIssue[];
    enabledIndices: Set<number>;
    onEdit: (index: number) => void;
    onToggle: (index: number) => void;
    onConfirm: () => void;
}
export declare function IssueList({ issues, enabledIndices, onEdit, onToggle, onConfirm, }: IssueListProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=IssueList.d.ts.map