import { useChatStore } from "../../stores/chatStore";

const Sidebar = () => {
    const {
        currentView,
        setView,
        projects,
        activeProjectId,
        createNewProject,
    } = useChatStore();

    return (
        <div className="w-16 bg-[#0a0a0a] border-r border-[#252525] flex flex-col items-center py-4 gap-2 z-50">
            {/* Logo */}
            <div
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-pink-500 flex items-center justify-center mb-4 shadow-lg shadow-orange-500/25 cursor-pointer hover:scale-105 transition-all"
                onClick={createNewProject}
            >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>

            {/* Divider */}
            <div className="w-8 h-[1px] bg-[#333] mb-2" />

            {/* Navigation */}
            <button
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group relative ${currentView === "welcome"
                    ? "bg-white/10 text-white ring-1 ring-white/20"
                    : "text-gray-500 hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                onClick={createNewProject}
                title="New Project"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <div className="absolute left-full ml-2 px-2 py-1 bg-[#333] text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    New Project
                </div>
            </button>

            <button
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group relative ${currentView === "project_history"
                    ? "bg-white/10 text-white ring-1 ring-white/20"
                    : "text-gray-500 hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                onClick={() => setView("project_history")}
                title="Projects History"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                <div className="absolute left-full ml-2 px-2 py-1 bg-[#333] text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    Projects ({projects.length})
                </div>
            </button>

            {/* Active Project Shortcut */}
            {activeProjectId && (
                <button
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group relative ${currentView === "active_project"
                        ? "bg-violet-600/20 text-violet-400 ring-1 ring-violet-500/30"
                        : "text-gray-500 hover:text-white hover:bg-[#1a1a1a]"
                        }`}
                    onClick={() => setView("active_project")}
                    title="Back to Active Project"
                >
                    <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-[10px] text-white font-bold">
                        {useChatStore.getState().projectName.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute left-full ml-2 px-2 py-1 bg-[#333] text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                        Current Building
                    </div>
                </button>
            )}

            {/* Spacer */}
            <div className="flex-1" />

            <button
                className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1a1a1a] transition-all group relative"
                title="Documentation"
                onClick={() => window.open("https://github.com/tauri-apps/tauri", "_blank")}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
            </button>
        </div>
    );
};

export default Sidebar;
