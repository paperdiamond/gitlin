import type { ParsedIssue } from "../../types.js";
interface ConfirmationProps {
    issues: ParsedIssue[];
    onConfirm: () => void;
    onCancel: () => void;
}
export declare function Confirmation({ issues, onConfirm, onCancel, }: ConfirmationProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=Confirmation.d.ts.map