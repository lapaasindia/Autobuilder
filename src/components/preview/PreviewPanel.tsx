import { useState, useEffect } from "react";
import { useChatStore } from "../../stores/chatStore";
import { usePreviewStore } from "../../stores/previewStore";

type DeviceType = "desktop" | "tablet" | "mobile";

const PreviewPanel = () => {
    const [deviceType, setDeviceType] = useState<DeviceType>("desktop");
    const { isGenerating, buildPhase, messages } = useChatStore();
    const { previewUrl, files, isLoading, updateFromResponse, setLoading, clearPreview } = usePreviewStore();

    const deviceConfig: Record<DeviceType, { width: string; height?: string; label: string }> = {
        desktop: { width: "100%", label: "Desktop" },
        tablet: { width: "768px", height: "1024px", label: "Tablet" },
        mobile: { width: "375px", height: "667px", label: "Mobile" },
    };

    const currentDevice = deviceConfig[deviceType];

    // Watch for code in AI responses during building phase
    useEffect(() => {
        if (buildPhase === "building" && messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.role === "assistant" && lastMessage.content) {
                updateFromResponse(lastMessage.content);
            }
        }
    }, [messages, buildPhase, updateFromResponse]);

    // Set loading when generation starts in building phase
    useEffect(() => {
        if (isGenerating && buildPhase === "building") {
            setLoading(true);
        }
    }, [isGenerating, buildPhase, setLoading]);

    const showPreview = previewUrl && files.length > 0;

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a]">
            {/* File tabs - only show when files exist */}
            {files.length > 0 && (
                <div className="flex items-center gap-1 px-4 py-2 border-b border-[#252525] bg-[#0f0f0f] overflow-x-auto">
                    {files.slice(0, 5).map((file, idx) => (
                        <button
                            key={idx}
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a1a] rounded-lg text-xs text-gray-400 hover:text-white transition-all whitespace-nowrap"
                        >
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            {file.path.split("/").pop()}
                        </button>
                    ))}
                    {files.length > 5 && (
                        <span className="text-xs text-gray-500 px-2">+{files.length - 5} more</span>
                    )}
                </div>
            )}

            {/* Preview Content */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
                <div
                    className={`bg-white rounded-xl overflow-hidden transition-all duration-300 shadow-2xl shadow-black/50 ${deviceType !== "desktop" ? "ring-8 ring-[#1a1a1a]" : ""
                        }`}
                    style={{
                        width: currentDevice.width,
                        height: currentDevice.height || "100%",
                        maxWidth: "100%",
                        maxHeight: "100%",
                    }}
                >
                    {showPreview ? (
                        <iframe
                            src={previewUrl}
                            className="w-full h-full border-0"
                            title="Preview"
                            sandbox="allow-scripts"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#0f0f0f] text-center p-8 relative overflow-hidden">
                            {/* Background animation */}
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20" />

                            {/* Animated circles */}
                            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
                            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

                            <div className="relative z-10">
                                {/* Status icon */}
                                {isGenerating || isLoading ? (
                                    <div className="mb-6">
                                        <div className="w-20 h-20 relative">
                                            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-spin" style={{ animationDuration: "3s" }} />
                                            <div className="absolute inset-1 rounded-full bg-[#0f0f0f] flex items-center justify-center">
                                                <span className="text-3xl">⚡</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center mb-6 mx-auto">
                                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                )}

                                <h3 className="text-xl font-semibold text-white mb-2">
                                    {isGenerating || isLoading ? "Getting ready..." :
                                        buildPhase === "questionnaire" ? "Understanding your needs" :
                                            buildPhase === "planning" ? "Creating your plan" :
                                                buildPhase === "building" ? "Generating code..." :
                                                    "Ready to preview"}
                                </h3>

                                <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">
                                    {isGenerating || isLoading ? "Your app is being generated. This may take a moment..." :
                                        buildPhase === "questionnaire" ? "Answer the questions to help build exactly what you need." :
                                            buildPhase === "planning" ? "Review the plan then click 'Start Building' to begin." :
                                                buildPhase === "building" ? "Code is being generated and will appear here shortly..." :
                                                    "Your live preview will appear here once the code is generated."}
                                </p>

                                {/* Feature badges */}
                                <div className="flex flex-wrap justify-center gap-2">
                                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white/60 text-xs">
                                        React + Vite
                                    </span>
                                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white/60 text-xs">
                                        TailwindCSS
                                    </span>
                                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white/60 text-xs">
                                        TypeScript
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between px-6 py-6 pb-12 border-t border-[#252525] bg-[#0f0f0f]">
                {/* Device Selector */}
                <div className="flex items-center gap-1 bg-[#1a1a1a] rounded-lg p-1">
                    {(["desktop", "tablet", "mobile"] as DeviceType[]).map((device) => (
                        <button
                            key={device}
                            onClick={() => setDeviceType(device)}
                            className={`p-2 rounded-md transition-all ${deviceType === device
                                ? "bg-white text-black"
                                : "text-gray-400 hover:text-white"
                                }`}
                            title={deviceConfig[device].label}
                        >
                            {device === "desktop" && (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            )}
                            {device === "tablet" && (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            )}
                            {device === "mobile" && (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            )}
                        </button>
                    ))}
                </div>

                {/* Center - File count */}
                {files.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span>{files.length} file{files.length !== 1 ? "s" : ""} generated</span>
                    </div>
                )}

                {/* Right - Actions */}
                <div className="flex items-center gap-2">
                    {files.length > 0 && (
                        <button
                            onClick={clearPreview}
                            className="p-2 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-all"
                            title="Clear preview"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    )}
                    <button className="p-2 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PreviewPanel;
