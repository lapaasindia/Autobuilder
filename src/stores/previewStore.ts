import { create } from "zustand";
import { ParsedFile, parseCodeBlocks, generateProjectStructure } from "../services/codeParser";
import { createPreviewUrl, revokePreviewUrl, generatePreviewFromFiles, createLoadingHtml, createErrorHtml } from "../services/previewServer";

interface PreviewState {
    // Preview state
    previewUrl: string | null;
    isLoading: boolean;
    error: string | null;

    // Parsed files
    files: ParsedFile[];
    projectStructure: string;

    // Actions
    updateFromResponse: (response: string) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    clearPreview: () => void;
}

export const usePreviewStore = create<PreviewState>((set, get) => ({
    previewUrl: null,
    isLoading: false,
    error: null,
    files: [],
    projectStructure: "",

    updateFromResponse: (response: string) => {
        const { previewUrl: oldUrl } = get();

        // Clean up old URL
        if (oldUrl) {
            revokePreviewUrl(oldUrl);
        }

        try {
            // Parse code blocks from response
            const files = parseCodeBlocks(response);

            if (files.length === 0) {
                // No code yet, keep loading state
                return;
            }

            // Generate preview
            const previewUrl = generatePreviewFromFiles(files);
            const projectStructure = generateProjectStructure(files);

            set({
                files,
                previewUrl,
                projectStructure,
                isLoading: false,
                error: null,
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to parse code";
            const errorUrl = createPreviewUrl(createErrorHtml(errorMessage));

            set({
                error: errorMessage,
                previewUrl: errorUrl,
                isLoading: false,
            });
        }
    },

    setLoading: (loading: boolean) => {
        if (loading) {
            const loadingUrl = createPreviewUrl(createLoadingHtml());
            set({ isLoading: true, previewUrl: loadingUrl, error: null });
        } else {
            set({ isLoading: false });
        }
    },

    setError: (error: string | null) => {
        if (error) {
            const errorUrl = createPreviewUrl(createErrorHtml(error));
            set({ error, previewUrl: errorUrl, isLoading: false });
        } else {
            set({ error: null });
        }
    },

    clearPreview: () => {
        const { previewUrl } = get();
        if (previewUrl) {
            revokePreviewUrl(previewUrl);
        }
        set({
            previewUrl: null,
            isLoading: false,
            error: null,
            files: [],
            projectStructure: "",
        });
    },
}));
