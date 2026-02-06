import { useRef, useEffect } from "react";
import { useChatStore } from "../../stores/chatStore";

const LogsPanel = () => {
    const { logs, clearLogs } = useChatStore();
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="h-full flex flex-col bg-[#0a0a0a]">
            <div className="p-4 border-b border-[#252525] flex items-center justify-between">
                <h3 className="text-white font-bold text-sm uppercase tracking-wider">Build Logs</h3>
                <button
                    onClick={clearLogs}
                    className="text-xs text-gray-500 hover:text-white transition-all"
                >
                    Clear
                </button>
            </div>
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 font-mono text-[12px] space-y-1"
            >
                {logs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-600 italic">
                        No logs yet
                    </div>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="flex gap-2 leading-relaxed">
                            <span className="text-gray-600 flex-shrink-0">
                                {log.timestamp.toLocaleTimeString([], { hour12: false })}
                            </span>
                            <span className={`
                                ${log.type === "error" ? "text-red-400" :
                                    log.type === "stderr" ? "text-orange-400" :
                                        log.type === "success" ? "text-green-400" :
                                            log.type === "stdout" ? "text-blue-300" :
                                                "text-gray-400"}
                            `}>
                                {log.message}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default LogsPanel;
