import { useChatStore } from "../stores/chatStore";

const ProjectHistory = ({ isHomeSection = false }: { isHomeSection?: boolean }) => {
    const { projects, loadProject, deleteProject, setView } = useChatStore();

    if (projects.length === 0) {
        if (isHomeSection) return null;
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0f0f0f]">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
                    <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No projects yet</h3>
                <p className="text-gray-500 max-w-sm">
                    Start your first project to see it appear here in your history.
                </p>
            </div>
        );
    }

    if (isHomeSection) {
        return (
            <div className="w-full py-16 px-8 lg:px-12 max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-6">
                        <h3 className="text-2xl font-bold text-white">Recently viewed</h3>
                        <div className="flex gap-4 text-sm text-gray-500 font-medium">
                            <button className="text-white border-b-2 border-white pb-1">My projects</button>
                            <button className="hover:text-white transition-colors pb-1">Shared with me</button>
                            <button className="hover:text-white transition-colors pb-1">Templates</button>
                        </div>
                    </div>
                    <button
                        onClick={() => setView("project_history")}
                        className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-all"
                    >
                        Browse all
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...projects].slice(0, 3).map((project) => (
                        <div
                            key={project.id}
                            onClick={() => loadProject(project.id)}
                            className="group cursor-pointer bg-[#141414] rounded-2xl border border-white/5 hover:border-white/10 transition-all overflow-hidden"
                        >
                            <div className="aspect-video bg-[#0a0a0a] relative flex items-center justify-center overflow-hidden">
                                {project.buildPhase === "complete" ? (
                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-indigo-600/20" />
                                ) : (
                                    <div className="w-12 h-12 rounded-full border-2 border-white/5 border-t-white/20 animate-spin" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <div className="px-5 py-2 bg-white text-black rounded-lg font-bold text-sm transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                        Open Project
                                    </div>
                                </div>
                            </div>
                            <div className="p-5 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-[#222] flex items-center justify-center text-xs font-bold text-gray-400">
                                    {project.name ? project.name.charAt(0).toUpperCase() : "P"}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-white truncate">{project.name || "Untitled"}</h4>
                                    <p className="text-[11px] text-gray-500 mt-0.5">
                                        Viewed {project.lastModified ? new Date(project.lastModified).toLocaleDateString() : "Recent"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="h-full bg-[#0f0f0f] overflow-y-auto p-8 lg:p-12">
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h2 className="text-3xl font-extrabold text-white tracking-tight">Your Projects</h2>
                        <p className="text-gray-500 mt-2">Manage and continue your building journey.</p>
                    </div>
                    <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-sm text-gray-400">
                        {projects.length} Total Projects
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <div
                            key={project.id}
                            className="group relative bg-[#1a1a1a] rounded-2xl border border-white/5 hover:border-violet-500/50 transition-all hover:shadow-2xl hover:shadow-violet-500/10 overflow-hidden"
                        >
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                        {project.name ? project.name.charAt(0).toUpperCase() : "P"}
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm("Are you sure you want to delete this project?")) {
                                                deleteProject(project.id);
                                            }
                                        }}
                                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>

                                <h4 className="text-lg font-bold text-white mb-2 truncate group-hover:text-violet-400 transition-colors">
                                    {project.name || "Untitled"}
                                </h4>
                                <p className="text-gray-500 text-sm line-clamp-2 mb-6 min-h-[40px]">
                                    {project.description || "No description"}
                                </p>

                                <div className="flex items-center justify-between mt-auto">
                                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${project.buildPhase === "complete" ? "bg-green-500/10 text-green-500" : "bg-blue-500/10 text-blue-500"
                                        }`}>
                                        {project.buildPhase || "unknown"}
                                    </span>
                                    <button
                                        onClick={() => loadProject(project.id)}
                                        className="flex items-center gap-2 text-sm font-bold text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/5 transition-all"
                                    >
                                        Open
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 -5l-5 5m5 -5H6" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProjectHistory;
