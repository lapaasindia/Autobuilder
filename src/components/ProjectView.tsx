import { useState } from "react";
import ChatPanel from "./chat/ChatPanel";
import PreviewPanel from "./preview/PreviewPanel";
import CodePanel from "./code/CodePanel";
import TaskListPanel from "./TaskListPanel";
import LogsPanel from "./chat/LogsPanel";
import FileExplorer from "./FileExplorer";
import { useChatStore } from "../stores/chatStore";

interface ProjectViewProps {
    projectName: string;
    onBack: () => void;
    onOpenSettings: () => void;
}

type ViewMode = "preview" | "code" | "split";
type LeftPanel = "chat" | "tasks" | "logs" | "files";

const ProjectView = ({ projectName, onBack, onOpenSettings }: ProjectViewProps) => {
    const [viewMode, setViewMode] = useState<ViewMode>("preview");
    const [leftPanel, setLeftPanel] = useState<LeftPanel>("chat");
    const [editingName, setEditingName] = useState(false);
    const [name, setName] = useState(projectName || "New Project");
    const { taskList, buildPhase, runProject, stopProject, isProjectRunning } = useChatStore();

    return (
        <div className="h-full flex flex-col bg-[#0f0f0f]">
            {/* Top Header Bar */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-[#0f0f0f]/80 backdrop-blur-xl z-30">
                {/* Left - Project Name */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="p-2 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-all"
                        title="Back to home"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>

                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
                            <span className="text-white text-sm font-bold">
                                {name.charAt(0).toUpperCase()}
                            </span>
                        </div>

                        {editingName ? (
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onBlur={() => setEditingName(false)}
                                onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                                className="bg-[#1a1a1a] border border-[#333] rounded-lg px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                                autoFocus
                            />
                        ) : (
                            <button
                                onClick={() => setEditingName(true)}
                                className="flex items-center gap-1 text-white font-medium hover:text-gray-300 transition-all"
                            >
                                <span className="truncate max-w-[200px] sm:max-w-xs">{name}</span>
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Build Phase Badge */}
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${buildPhase === "analyzing" ? "bg-blue-500/20 text-blue-400" :
                        buildPhase === "branding" ? "bg-pink-500/20 text-pink-400" :
                            buildPhase === "building" ? "bg-blue-500/20 text-blue-400" :
                                buildPhase === "complete" ? "bg-green-500/20 text-green-400" :
                                    buildPhase === "planning" ? "bg-purple-500/20 text-purple-400" :
                                        "bg-gray-500/20 text-gray-400"
                        }`}>
                        {buildPhase === "analyzing" && "🔍 Analyzing..."}
                        {buildPhase === "questionnaire" && "📝 Gathering Info"}
                        {buildPhase === "branding" && "✨ Customizing"}
                        {buildPhase === "planning" && "📋 Planning"}
                        {buildPhase === "building" && "⚡ Building..."}
                        {buildPhase === "complete" && "✅ Complete"}
                    </div>
                </div>

                {/* Center - View Toggle */}
                <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/5 rounded-2xl p-1.5 border border-white/5 shadow-2xl">
                    <div className="flex items-center gap-1 group">
                        <button className="p-2 text-gray-500 hover:text-white rounded-xl transition-all hover:bg-white/5" title="Undo">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                            </svg>
                        </button>
                        <button className="p-2 text-gray-500 hover:text-white rounded-xl transition-all hover:bg-white/5" title="Redo">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
                            </svg>
                        </button>
                    </div>

                    <div className="w-px h-5 bg-white/10 mx-1" />

                    <div className="flex items-center gap-1">
                        {/* Preview Button */}
                        <button
                            onClick={() => setViewMode("preview")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === "preview" ? "bg-white text-black shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Preview
                        </button>

                        {/* Code Button */}
                        <button
                            onClick={() => setViewMode("code")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === "code" ? "bg-white text-black shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                            </svg>
                            Code
                        </button>

                        {/* Split Button */}
                        <button
                            onClick={() => setViewMode("split")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${viewMode === "split" ? "bg-white text-black shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm8 0v16" />
                            </svg>
                            Split
                        </button>
                    </div>
                </div>

                {/* Right - Actions */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onOpenSettings}
                        className="p-2.5 text-white/40 hover:text-white hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10"
                        title="Settings"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                    <button className="flex items-center gap-2 px-5 py-2.5 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-sm font-bold">
                        <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Share
                    </button>
                    {buildPhase === "complete" && (
                        isProjectRunning ? (
                            <button
                                onClick={stopProject}
                                className="flex items-center gap-2 px-8 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-2xl transition-all text-sm font-extrabold shadow-xl border border-red-500/20"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2.5" />
                                </svg>
                                Stop
                            </button>
                        ) : (
                            <button
                                onClick={runProject}
                                className="flex items-center gap-2 px-8 py-2.5 bg-green-500/10 text-green-500 hover:bg-green-500/20 rounded-2xl transition-all text-sm font-extrabold shadow-xl border border-green-500/20"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Run App
                            </button>
                        )
                    )}
                    <button className="flex items-center gap-2 px-8 py-2.5 bg-white text-black rounded-2xl transition-all text-sm font-extrabold shadow-xl hover:bg-white/90 active:scale-95">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        Publish
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel Toggle */}
                <div className="w-12 bg-[#0a0a0a] border-r border-[#252525] flex flex-col items-center gap-2 py-3">
                    <button
                        onClick={() => setLeftPanel("chat")}
                        className={`p-2 rounded-lg transition-all ${leftPanel === "chat" ? "bg-[#252525] text-white" : "text-gray-500 hover:text-white"
                            }`}
                        title="Chat"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setLeftPanel("tasks")}
                        className={`p-2 rounded-lg transition-all relative ${leftPanel === "tasks" ? "bg-[#252525] text-white" : "text-gray-500 hover:text-white"
                            }`}
                        title="Tasks"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        {taskList && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full text-[10px] flex items-center justify-center text-white">
                                {taskList.tasks.filter(t => t.status !== "complete").length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setLeftPanel("logs")}
                        className={`p-2 rounded-lg transition-all ${leftPanel === "logs" ? "bg-[#252525] text-white" : "text-gray-500 hover:text-white"
                            }`}
                        title="Logs"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setLeftPanel("files")}
                        className={`p-2 rounded-lg transition-all ${leftPanel === "files" ? "bg-[#252525] text-white" : "text-gray-500 hover:text-white"
                            }`}
                        title="File Explorer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                    </button>
                </div>

                {/* Left Panel Content */}
                <div className="w-[380px] border-r border-[#252525] flex flex-col">
                    {leftPanel === "chat" ? (
                        <ChatPanel />
                    ) : leftPanel === "tasks" ? (
                        taskList ? (
                            <TaskListPanel taskList={taskList} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500">
                                <p>No build plan yet</p>
                            </div>
                        )
                    ) : leftPanel === "logs" ? (
                        <LogsPanel />
                    ) : (
                        <FileExplorer />
                    )}
                </div>

                {/* Right Panel - Preview / Code / Split */}
                <div className="flex-1 flex">
                    {viewMode === "preview" && (
                        <div className="flex-1">
                            <PreviewPanel />
                        </div>
                    )}

                    {viewMode === "code" && (
                        <div className="flex-1">
                            <CodePanel />
                        </div>
                    )}

                    {viewMode === "split" && (
                        <>
                            <div className="flex-1 border-r border-[#252525]">
                                <CodePanel />
                            </div>
                            <div className="flex-1">
                                <PreviewPanel />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectView;
