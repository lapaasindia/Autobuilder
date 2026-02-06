import { useState } from "react";
import { usePreviewStore } from "../../stores/previewStore";

const CodePanel = () => {
    const { files } = usePreviewStore();
    const [activeFileIndex, setActiveFileIndex] = useState(0);

    if (files.length === 0) {
        return (
            <div className="h-full flex items-center justify-center bg-[#0a0a0a] text-gray-500">
                <div className="text-center">
                    <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    <p className="text-sm">No code generated yet</p>
                </div>
            </div>
        );
    }

    const activeFile = files[activeFileIndex];

    // Simple syntax highlighting
    const highlightCode = (code: string, language: string): string => {
        // Basic keyword highlighting for JSX/TSX
        if (["tsx", "jsx", "typescript", "javascript"].includes(language)) {
            return code
                // Keywords
                .replace(/\b(const|let|var|function|return|if|else|for|while|import|export|from|default|async|await|try|catch|throw|new|class|extends|interface|type)\b/g, '<span class="text-purple-400">$1</span>')
                // Strings
                .replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '<span class="text-green-400">$&</span>')
                // JSX tags
                .replace(/(&lt;\/?[A-Z][a-zA-Z0-9]*)/g, '<span class="text-blue-400">$1</span>')
                // Numbers
                .replace(/\b(\d+)\b/g, '<span class="text-orange-400">$1</span>')
                // Comments
                .replace(/(\/\/.*$)/gm, '<span class="text-gray-500">$1</span>')
                .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-gray-500">$1</span>');
        }

        if (language === "css") {
            return code
                // Selectors
                .replace(/([.#]?[a-zA-Z][a-zA-Z0-9_-]*)\s*\{/g, '<span class="text-blue-400">$1</span> {')
                // Properties
                .replace(/([a-z-]+)\s*:/g, '<span class="text-purple-400">$1</span>:')
                // Values
                .replace(/:\s*([^;]+);/g, ': <span class="text-green-400">$1</span>;');
        }

        return code;
    };

    return (
        <div className="h-full flex flex-col bg-[#0a0a0a]">
            {/* File Tabs */}
            <div className="flex items-center gap-1 px-2 py-2 border-b border-[#252525] bg-[#0f0f0f] overflow-x-auto scrollbar-hide">
                {files.map((file, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveFileIndex(idx)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap ${idx === activeFileIndex
                            ? "bg-[#252525] text-white"
                            : "text-gray-400 hover:text-white hover:bg-[#1a1a1a]"
                            }`}
                    >
                        <FileIcon language={file.language} />
                        {file.path.split("/").pop()}
                    </button>
                ))}
            </div>

            {/* File Path */}
            <div className="flex items-center gap-2 px-4 py-2 text-xs text-gray-500 bg-[#0f0f0f] border-b border-[#252525]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                <span className="font-mono">{activeFile.path}</span>
                <span className="ml-auto">{activeFile.content.split("\n").length} lines</span>
            </div>

            {/* Code Content */}
            <div className="flex-1 overflow-auto">
                <pre className="p-4 text-sm font-mono leading-relaxed">
                    <code
                        className="text-gray-300"
                        dangerouslySetInnerHTML={{
                            __html: highlightCode(
                                escapeHtml(activeFile.content),
                                activeFile.language
                            )
                        }}
                    />
                </pre>
            </div>

            {/* Bottom Bar */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-[#252525] bg-[#0f0f0f] text-xs text-gray-500">
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                        <LanguageIcon language={activeFile.language} />
                        {activeFile.language.toUpperCase()}
                    </span>
                    <span>UTF-8</span>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-[#1a1a1a] rounded transition-all" title="Copy code">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    </button>
                    <button className="p-1.5 hover:bg-[#1a1a1a] rounded transition-all" title="Download file">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

// Helper components
const FileIcon = ({ language }: { language: string }) => {
    const colors: Record<string, string> = {
        tsx: "text-blue-400",
        jsx: "text-blue-400",
        typescript: "text-blue-400",
        javascript: "text-yellow-400",
        css: "text-pink-400",
        html: "text-orange-400",
        json: "text-yellow-400",
    };

    return (
        <span className={`w-2 h-2 rounded-full ${colors[language] || "text-gray-400"} bg-current`} />
    );
};

const LanguageIcon = ({ language: _language }: { language: string }) => {
    return (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </svg>
    );
};

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

export default CodePanel;
