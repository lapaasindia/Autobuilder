import ProjectHistory from "./ProjectHistory";
import { useState, useRef } from "react";
import { useChatStore } from "../stores/chatStore";

const WelcomeScreen = ({ onOpenSettings }: { onOpenSettings: () => void }) => {
    const [input, setInput] = useState("");
    const [showAttachMenu, setShowAttachMenu] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const { startProject, aiProvider, selectedModel, isConnected } = useChatStore();

    const getStatusText = () => {
        if (aiProvider === "ollama") {
            return isConnected ? `Local Ollama: ${selectedModel || "Connected"}` : "Ollama Disconnected";
        }
        if (aiProvider === "bedrock") return `AWS Bedrock: ${selectedModel?.split(".")[1] || selectedModel || "Ready"}`;
        if (aiProvider === "openai") return `OpenAI: ${selectedModel || "Ready"}`;
        if (aiProvider === "anthropic") return `Anthropic: ${selectedModel || "Ready"}`;
        return "Custom API Ready";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        startProject(input.trim());
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <div className="h-full w-full overflow-y-auto bg-[#0f0f0f] scroll-smooth">
            <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden px-8">
                {/* Ambient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/30 via-purple-950/20 to-[#0f0f0f]" />
                <div className="absolute top-0 left-0 right-0 h-[500px] bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent opacity-70" />

                {/* Top Navigation */}
                <div className="absolute top-0 left-0 right-0 p-8 flex justify-end z-20">
                    <button
                        onClick={onOpenSettings}
                        className="p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="relative z-10 w-full max-w-4xl flex flex-col items-center">
                    {/* Hero Text */}
                    <h1 className="text-6xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50 mb-4 text-center tracking-tighter">
                        Autobuilder
                    </h1>
                    <p className="text-xl text-gray-400 mb-16 font-light text-center max-w-lg">
                        Turn your ideas into full-stack applications instantly.
                    </p>

                    {/* Unified Input Region */}
                    <form onSubmit={handleSubmit} className="w-full relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 to-blue-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-3xl" />

                        <div className="relative bg-[#1a1a1a] rounded-3xl border border-white/10 shadow-2xl transition-all hover:border-white/20 hover:shadow-violet-500/10">
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="What do you want to build? (e.g. 'A crypto portfolio tracker with live charts')"
                                className="w-full h-40 px-8 py-8 bg-transparent text-white placeholder-gray-500 focus:outline-none resize-none text-2xl leading-relaxed font-light"
                                autoFocus
                            />

                            <div className="px-6 py-4 flex justify-between items-center border-t border-white/5">
                                <button
                                    type="button"
                                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                                    className="text-gray-400 hover:text-white transition-colors p-2"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    </svg>
                                </button>

                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg active:scale-95 flex items-center gap-2"
                                >
                                    <span>Create Project</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Suggestions */}
                    <div className="mt-12 w-full overflow-x-auto pb-4 hide-scrollbar">
                        <div className="flex justify-center gap-3">
                            {[
                                "E-commerce Dashboard",
                                "SaaS Landing Page",
                                "Task Management Board",
                                "Real-time Chat App"
                            ].map((suggestion) => (
                                <button
                                    key={suggestion}
                                    onClick={() => setInput(suggestion)}
                                    className="px-5 py-2.5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full border border-white/5 transition-all whitespace-nowrap text-sm"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Footer Status */}
                    <div className="mt-8 mb-20 flex items-center gap-2 text-xs text-white/30 animate-fade-in text-center justify-center">
                        <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)] ${aiProvider === "ollama" && !isConnected ? "bg-red-500" : "bg-green-500"}`} />
                        <span className="font-mono tracking-wide uppercase opacity-80">
                            {getStatusText()?.replace(/-/g, " ")}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-white/10 mx-2" />
                        <span className="opacity-50">Scroll down for your history</span>
                        <svg className="w-3 h-3 animate-bounce opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Nested History Section */}
            <div className="bg-[#0a0a0a] border-t border-white/5">
                <ProjectHistory isHomeSection={true} />
            </div>
        </div>
    );
};

export default WelcomeScreen;
