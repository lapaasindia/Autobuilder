import { usePreviewStore } from "../stores/previewStore";
import { useChatStore } from "../stores/chatStore";
import { executionService } from "../services/executionService";

const FileExplorer = () => {
    const { files } = usePreviewStore();
    const { projectPath } = useChatStore();

    const handleOpenFolder = async () => {
        if (projectPath) {
            try {
                await executionService.openFolder(projectPath);
            } catch (error) {
                console.error("Failed to open folder:", error);
            }
        }
    };

    if (files.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0a0a0a]">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                </div>
                <h3 className="text-sm font-bold text-gray-400 mb-1">No files generated</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                    Start build to see the project structure and generated files here.
                </p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-[#0a0a0a] overflow-hidden">
            <div className="px-6 py-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Project Files</h3>
                    <p className="text-[10px] text-gray-500 mt-1 uppercase">{files.length} items total</p>
                </div>
                {projectPath && (
                    <button
                        onClick={handleOpenFolder}
                        className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                        title="Reveal in Finder/Explorer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
                <div className="space-y-1">
                    {files.map((file, idx) => {
                        const fileName = file.path.split("/").pop();
                        const dirName = file.path.split("/").slice(0, -1).join("/");

                        return (
                            <div
                                key={idx}
                                className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5"
                            >
                                <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <span className="text-sm">
                                        {fileName?.endsWith(".tsx") || fileName?.endsWith(".ts") ? "🔷" :
                                            fileName?.endsWith(".css") ? "🎨" :
                                                fileName?.endsWith(".json") ? "📦" : "📄"}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-300 truncate group-hover:text-white transition-colors">
                                        {fileName}
                                    </div>
                                    {dirName && (
                                        <div className="text-[10px] text-gray-500 truncate mt-0.5">
                                            {dirName}
                                        </div>
                                    )}
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {projectPath && (
                <div className="p-4 border-t border-white/5 bg-white/[0.01]">
                    <button
                        onClick={handleOpenFolder}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition-all shadow-lg active:scale-95"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1a2 2 0 002 2h1a2 2 0 012 2v3a2 2 0 01-2 2H5z" />
                        </svg>
                        Open Project Folder
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileExplorer;
