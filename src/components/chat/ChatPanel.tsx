import { useState, useRef, useEffect } from "react";
import { useChatStore } from "../../stores/chatStore";

const ChatPanel = () => {
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const {
        messages,
        isGenerating,
        sendMessage,
        stopGeneration,
        buildPhase,
        isConnected,
    } = useChatStore();

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isGenerating) return;

        const message = input.trim();
        setInput("");
        await sendMessage(message);
    };

    const getPlaceholder = () => {
        switch (buildPhase) {
            case "analyzing":
            case "analyzing_responses":
                return "AI is analyzing your project...";
            case "questionnaire":
                return "Answering questions...";
            case "branding":
                return "Customizing your brand...";
            case "generating_prd":
                return "Drafting detailed PRD...";
            case "planning":
                return "Type 'start' or 'build' to begin building...";
            case "building":
                return "Ask questions or give feedback...";
            case "complete":
                return "Ask for changes or improvements...";
            default:
                return "Describe what you want to build...";
        }
    };

    const getPhaseInfo = () => {
        switch (buildPhase) {
            case "analyzing":
            case "analyzing_responses":
                return { icon: "🔍", label: "Analyzing...", color: "text-blue-400" };
            case "questionnaire":
                return { icon: "📝", label: "Gathering Requirements", color: "text-yellow-400" };
            case "branding":
                return { icon: "✨", label: "Customizing Brand", color: "text-pink-400" };
            case "generating_prd":
                return { icon: "🧠", label: "Planning Architecture", color: "text-purple-400" };
            case "planning":
                return { icon: "📋", label: "Ready to Build", color: "text-purple-400" };
            case "building":
                return { icon: "⚡", label: "Building", color: "text-blue-400" };
            case "complete":
                return { icon: "✅", label: "Complete", color: "text-green-400" };
            default:
                return null;
        }
    };

    const phaseInfo = getPhaseInfo();

    return (
        <div className="h-full flex flex-col bg-[#0f0f0f]">
            {/* Header */}
            <div className="px-4 py-3 border-b border-[#252525]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {phaseInfo && (
                            <>
                                <span className={`${phaseInfo.color}`}>{phaseInfo.icon}</span>
                                <span className={`text-sm font-medium ${phaseInfo.color}`}>{phaseInfo.label}</span>
                            </>
                        )}
                    </div>
                    <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div
                            className={`max-w-[85%] rounded-[24px] px-6 py-4 transition-all shadow-sm ${msg.role === "user"
                                ? "bg-violet-600 text-white shadow-violet-500/10"
                                : msg.type === "prd"
                                    ? "bg-white/5 border border-purple-500/20"
                                    : msg.type === "code"
                                        ? "bg-white/5 border border-green-500/20"
                                        : msg.type === "task_update"
                                            ? "bg-white/5 border border-blue-500/20"
                                            : "bg-white/5 text-gray-100 border border-white/5"
                                }`}
                        >
                            {msg.type === "prd" && (
                                <div className="flex items-center gap-2 text-purple-400 text-xs mb-2">
                                    <span>📋</span> Build Plan
                                </div>
                            )}
                            {msg.type === "code" && (
                                <div className="flex items-center gap-2 text-green-400 text-xs mb-2">
                                    <span>💻</span> Generated Code
                                </div>
                            )}
                            {msg.type === "task_update" && (
                                <div className="flex items-center gap-2 text-blue-400 text-xs mb-2">
                                    <span>🔨</span> Task Update
                                </div>
                            )}

                            {/* Render markdown-style content */}
                            <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                {renderMarkdown(msg.content)}
                            </div>
                        </div>
                    </div>
                ))}

                {/* Generating indicator */}
                {isGenerating && (
                    <div className="flex justify-start">
                        <div className="bg-white/5 rounded-[24px] px-6 py-4 flex items-center gap-3 border border-white/5 border-dashed">
                            <div className="flex gap-1.5">
                                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                            </div>
                            <span className="text-gray-500 text-sm font-medium">Generating magic...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 pb-12 border-t border-[#252525]">
                {/* Quick action hints */}
                {buildPhase === "planning" && (
                    <div className="flex items-center gap-2 mb-3">
                        <button
                            onClick={() => sendMessage("start")}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all"
                        >
                            🚀 Start Building
                        </button>
                        <span className="text-gray-500 text-sm">or type "build" to begin</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="relative">
                    <div className="flex items-center gap-2 bg-[#1a1a1a] rounded-xl border border-[#333] focus-within:border-[#444] transition-all">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={getPlaceholder()}
                            disabled={buildPhase === "questionnaire" || buildPhase === "analyzing" || buildPhase === "branding"}
                            className="flex-1 bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none disabled:opacity-50"
                        />

                        {isGenerating ? (
                            <button
                                type="button"
                                onClick={stopGeneration}
                                className="mr-2 p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-all"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <rect x="6" y="6" width="12" height="12" rx="2" />
                                </svg>
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={!input.trim() || buildPhase === "questionnaire" || buildPhase === "analyzing" || buildPhase === "branding"}
                                className="mr-2 p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

// Simple markdown renderer
function renderMarkdown(content: string): React.ReactNode {
    // Split into lines and process
    const lines = content.split("\n");
    const elements: React.ReactNode[] = [];

    lines.forEach((line, index) => {
        // Headers
        if (line.startsWith("## ")) {
            elements.push(
                <h2 key={index} className="text-lg font-bold text-white mt-4 mb-2">
                    {line.replace("## ", "")}
                </h2>
            );
            return;
        }
        if (line.startsWith("### ")) {
            elements.push(
                <h3 key={index} className="text-md font-semibold text-gray-200 mt-3 mb-1">
                    {line.replace("### ", "")}
                </h3>
            );
            return;
        }

        // Checkboxes
        if (line.startsWith("- [ ] ")) {
            elements.push(
                <div key={index} className="flex items-center gap-2 text-gray-300">
                    <span className="w-4 h-4 border border-gray-500 rounded" />
                    {line.replace("- [ ] ", "")}
                </div>
            );
            return;
        }
        if (line.startsWith("- [x] ")) {
            elements.push(
                <div key={index} className="flex items-center gap-2 text-gray-400 line-through">
                    <span className="w-4 h-4 bg-green-500 rounded flex items-center justify-center text-white text-xs">✓</span>
                    {line.replace("- [x] ", "")}
                </div>
            );
            return;
        }

        // Bold text
        let processedLine: React.ReactNode = line;
        if (line.includes("**")) {
            const parts = line.split(/\*\*/);
            processedLine = parts.map((part, i) =>
                i % 2 === 1 ? <strong key={i} className="font-bold">{part}</strong> : part
            );
        }

        elements.push(
            <span key={index}>
                {processedLine}
                {index < lines.length - 1 && <br />}
            </span>
        );
    });

    return elements;
}

export default ChatPanel;
