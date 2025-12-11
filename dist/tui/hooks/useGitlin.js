import { useState, useCallback } from "react";
import { Gitlin } from "../../index.js";
import { loadConfig } from "../utils/config-loader.js";
export function useGitlin() {
    const [gitlin, setGitlin] = useState(null);
    const [error, setError] = useState(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const initialize = useCallback(() => {
        try {
            const config = loadConfig();
            const instance = new Gitlin(config);
            setGitlin(instance);
            setIsInitialized(true);
            setError(null);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setIsInitialized(false);
        }
    }, []);
    const fetchComments = useCallback(async (owner, repo, prNumber) => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
        return gitlin.fetchAllPRComments(owner, repo, prNumber);
    }, [gitlin]);
    const checkExistingTickets = useCallback(async (comments) => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
        return gitlin.checkExistingTickets(comments);
    }, [gitlin]);
    const parseComments = useCallback(async (comments, context) => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
        return gitlin.parseSelectedComments(comments, context);
    }, [gitlin]);
    const createIssues = useCallback(async (issues, prUrl) => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
        return gitlin.createIssues(issues, prUrl);
    }, [gitlin]);
    const getLabels = useCallback(async () => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
        return gitlin.getAvailableLabels();
    }, [gitlin]);
    const verify = useCallback(async () => {
        if (!gitlin)
            throw new Error("Gitlin not initialized");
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
//# sourceMappingURL=useGitlin.js.map