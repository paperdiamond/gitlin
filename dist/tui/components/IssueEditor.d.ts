import type { ParsedIssue } from "../../types.js";
interface IssueEditorProps {
    issue: ParsedIssue;
    index: number;
    availableLabels: string[];
    onSave: (index: number, issue: ParsedIssue) => void;
    onCancel: () => void;
}
export declare function IssueEditor({ issue, index, availableLabels, onSave, onCancel, }: IssueEditorProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=IssueEditor.d.ts.map