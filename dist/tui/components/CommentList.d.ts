import type { CommentData } from "../../types.js";
interface CommentListProps {
    comments: CommentData[];
    selectedIds: Set<number>;
    onSubmit: (selectedIds: Set<number>) => void;
}
export declare function CommentList({ comments, selectedIds: initialSelectedIds, onSubmit, }: CommentListProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=CommentList.d.ts.map