import { useState, useEffect } from "react";
import { useChatStore, AIProviderName } from "../stores/chatStore";
import { open } from "@tauri-apps/plugin-dialog";

const SettingsModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const {
        selectedModel,
        setSelectedModel,
        aiProvider,
        setAiProvider,
        awsCredentials,
        setAwsCredentials,
        openaiKey,
        setOpenaiKey,
        anthropicKey,
        setAnthropicKey,
        customApiConfig,
        setCustomApiConfig,
        availableModels,
        isConnected,
        baseProjectPath,
        setBaseProjectPath,
        googleKey,
        setGoogleKey,
        moonshotKey,
        setMoonshotKey
    } = useChatStore();

    const isTauri = typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__;

    const [activeTab, setActiveTab] = useState<AIProviderName>(aiProvider);

    // Bedrock local state
    const [awsAccessKey, setAwsAccessKey] = useState(awsCredentials?.accessKey || "");
    const [awsSecretKey, setAwsSecretKey] = useState(awsCredentials?.secretKey || "");
    const [awsRegion, setAwsRegion] = useState(awsCredentials?.region || "us-east-1");

    // OpenAI local state
    const [oKey, setOKey] = useState(openaiKey || "");

    // Anthropic local state
    const [aKey, setAKey] = useState(anthropicKey || "");

    // Custom local state
    const [cBaseUrl, setCBaseUrl] = useState(customApiConfig?.baseUrl || "");
    const [cApiKey, setCApiKey] = useState(customApiConfig?.apiKey || "");

    // Google local state
    const [gKey, setGKey] = useState(googleKey || "");

    // Moonshot local state
    const [mKey, setMKey] = useState(moonshotKey || "");

    // Project local state
    const [bPath, setBPath] = useState(baseProjectPath || "");

    useEffect(() => {
        if (isOpen) {
            setActiveTab(aiProvider);
        }
    }, [isOpen, aiProvider]);

    const handleSave = () => {
        setAiProvider(activeTab);

        if (activeTab === "bedrock") {
            setAwsCredentials({ accessKey: awsAccessKey, secretKey: awsSecretKey, region: awsRegion });
        } else if (activeTab === "openai") {
            setOpenaiKey(oKey);
        } else if (activeTab === "anthropic") {
            setAnthropicKey(aKey);
        } else if (activeTab === "custom") {
            setCustomApiConfig({ baseUrl: cBaseUrl, apiKey: cApiKey });
        } else if (activeTab === "project") {
            setBaseProjectPath(bPath);
        } else if (activeTab === "google") {
            setGoogleKey(gKey);
        } else if (activeTab === "moonshot") {
            setMoonshotKey(mKey);
        }

        onClose();
    };

    const handleBrowse = async () => {
        if (!isTauri) return;

        try {
            const selected = await open({
                directory: true,
                multiple: false,
                title: "Select Project Base Directory"
            });
            if (selected && typeof selected === "string") {
                setBPath(selected);
            }
        } catch (error) {
            console.error("Failed to open dialog:", error);
        }
    };

    if (!isOpen) return null;

    const tabs: { id: AIProviderName; label: string; icon: string }[] = [
        { id: "ollama", label: "Local (Ollama)", icon: "🏠" },
        { id: "openai", label: "OpenAI", icon: "🤖" },
        { id: "anthropic", label: "Anthropic", icon: "🎭" },
        { id: "google", label: "Google", icon: "🔮" },
        { id: "moonshot", label: "Moonshot / Kimi", icon: "🌙" },
        { id: "bedrock", label: "AWS Bedrock", icon: "☁️" },
        { id: "custom", label: "Custom", icon: "⚙️" },
        { id: "project", label: "Project", icon: "📁" },
        { id: "install", label: "Install App", icon: "⬇️" }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-4xl bg-[#151515] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between bg-white/[0.03]">
                    <div>
                        <h2 className="text-2xl font-bold text-white tracking-tight">System Settings</h2>
                        <p className="text-gray-500 text-sm mt-1 font-medium">Manage AI providers, models and system behavior</p>
                    </div>
                    <button onClick={onClose} className="p-2.5 hover:bg-white/10 rounded-full transition-all group">
                        <svg className="w-6 h-6 text-gray-500 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar Tabs */}
                    <div className="w-56 bg-white/[0.01] border-r border-white/5 p-6 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all relative group ${activeTab === tab.id
                                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                                    : "text-gray-500 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <span className="text-lg opacity-80 group-hover:opacity-100 transition-opacity">{tab.icon}</span>
                                {tab.label.split(" (")[0]}
                                {activeTab === tab.id && (
                                    <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white/80" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
                        {!isTauri && (activeTab === "bedrock" || activeTab === "ollama") && (
                            <div className="mb-8 p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-start gap-4 animate-pulse">
                                <span className="text-xl">⚠️</span>
                                <div>
                                    <div className="text-sm font-bold text-orange-400">Environment Restriction</div>
                                    <div className="text-xs text-orange-400/80 mt-1 leading-relaxed">
                                        {activeTab === "bedrock"
                                            ? "AWS Bedrock requires the Tauri desktop application to work securely. It cannot be used directly from a browser."
                                            : "Local Ollama integration works best in the Tauri desktop application due to browser CORS restrictions."}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "bedrock" && (
                            <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-start gap-4">
                                <span className="text-xl">ℹ️</span>
                                <div>
                                    <div className="text-sm font-bold text-blue-400">Note on Models</div>
                                    <div className="text-xs text-blue-400/80 mt-1 leading-relaxed">
                                        Google models (Gemini, PaLM) are <strong>not available</strong> on AWS Bedrock.
                                        Please use <strong>Claude 3.5 Sonnet</strong> or <strong>Llama 3.3</strong> for state-of-the-art performance.
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "ollama" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
                                    <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-red-500"}`} />
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-white">Status</div>
                                        <div className="text-xs text-gray-400">{isConnected ? "Ollama is running locally" : "Ollama not detected"}</div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model Selection</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        {availableModels.length > 0 ? (
                                            availableModels.map(m => <option key={m} value={m}>{m}</option>)
                                        ) : (
                                            <option>Loading models...</option>
                                        )}
                                    </select>
                                    <p className="text-xs text-gray-500 italic">Preferred: qwen2.5-coder, llama3.1, or deepseek-coder</p>
                                </div>
                            </div>
                        )}

                        {activeTab === "openai" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">OpenAI API Key</label>
                                    <input
                                        type="password"
                                        value={oKey}
                                        onChange={(e) => setOKey(e.target.value)}
                                        placeholder="sk-..."
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        <option value="gpt-4o">gpt-4o</option>
                                        <option value="gpt-4o-mini">gpt-4o-mini</option>
                                        <option value="gpt-4-turbo">gpt-4-turbo</option>
                                        <option value="o1-preview">o1-preview</option>
                                        <option value="o1-mini">o1-mini</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {activeTab === "anthropic" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Anthropic API Key</label>
                                    <input
                                        type="password"
                                        value={aKey}
                                        onChange={(e) => setAKey(e.target.value)}
                                        placeholder="sk-ant-..."
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        <option value="claude-3-5-sonnet-20241022">claude-3-5-sonnet-20241022</option>
                                        <option value="claude-3-5-haiku-20241022">claude-3-5-haiku-20241022</option>
                                        <option value="claude-3-opus-20240229">claude-3-opus-20240229</option>
                                        <option value="claude-3-sonnet-20240229">claude-3-sonnet-20240229</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {activeTab === "google" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Google API Key</label>
                                    <input
                                        type="password"
                                        value={gKey}
                                        onChange={(e) => setGKey(e.target.value)}
                                        placeholder="AIzaSy..."
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                    <p className="text-xs text-gray-500">
                                        Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-violet-400 hover:underline">Google AI Studio</a>.
                                    </p>
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        <option value="gemini-1.5-pro">Gemini 1.5 Pro (Latest)</option>
                                        <option value="gemini-1.5-flash">Gemini 1.5 Flash (Fast)</option>
                                        <option value="gemini-pro">Gemini Pro</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {activeTab === "moonshot" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Moonshot API Key</label>
                                    <input
                                        type="password"
                                        value={mKey}
                                        onChange={(e) => setMKey(e.target.value)}
                                        placeholder="sk-..."
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                    <p className="text-xs text-gray-500">
                                        Get your key from <a href="https://platform.moonshot.ai/" target="_blank" className="text-violet-400 hover:underline">Moonshot Open Platform</a>.
                                    </p>
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        <option value="moonshot-v1-8k">Moonshot V1 8k (Official)</option>
                                        <option value="moonshot-v1-32k">Moonshot V1 32k (Official)</option>
                                        <option value="moonshot-v1-128k">Moonshot V1 128k (Official)</option>
                                        <option disabled>──────────</option>
                                        <option value="moonshotai/kimi-k2.5">Kimi K 2.5 (NVIDIA)</option>
                                        <option value="moonshotai/kimi-k2-instruct">Kimi K 2 Instruct (NVIDIA)</option>
                                        <option value="moonshotai/kimi-k2-thinking">Kimi K 2 Thinking (NVIDIA)</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {activeTab === "bedrock" && (
                            <div className="space-y-5 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Access Key ID</label>
                                    <input
                                        type="text"
                                        value={awsAccessKey}
                                        onChange={(e) => setAwsAccessKey(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Secret Access Key</label>
                                    <input
                                        type="password"
                                        value={awsSecretKey}
                                        onChange={(e) => setAwsSecretKey(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Region</label>
                                    <input
                                        type="text"
                                        value={awsRegion}
                                        onChange={(e) => setAwsRegion(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-300">Model Selection</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                                    >
                                        <optgroup label="Anthropic">
                                            <option value="anthropic.claude-3-5-sonnet-20241022-v2:0">Claude 3.5 Sonnet v2 (Latest)</option>
                                            <option value="anthropic.claude-3-5-haiku-20241022-v1:0">Claude 3.5 Haiku</option>
                                            <option value="anthropic.claude-3-opus-20240229-v1:0">Claude 3 Opus</option>
                                        </optgroup>
                                        <optgroup label="Amazon Nova">
                                            <option value="amazon.nova-pro-v1:0">Amazon Nova Pro</option>
                                            <option value="amazon.nova-lite-v1:0">Amazon Nova Lite</option>
                                            <option value="amazon.nova-micro-v1:0">Amazon Nova Micro</option>
                                        </optgroup>
                                        <optgroup label="Meta Llama">
                                            <option value="meta.llama3-3-70b-instruct-v1:0">Llama 3.3 70B (Latest)</option>
                                            <option value="meta.llama3-1-405b-instruct-v1:0">Llama 3.1 405B</option>
                                            <option value="meta.llama3-1-70b-instruct-v1:0">Llama 3.1 70B</option>
                                            <option value="meta.llama3-2-3b-instruct-v1:0">Llama 3.2 3B</option>
                                        </optgroup>
                                        <optgroup label="Mistral AI">
                                            <option value="mistral.mistral-large-2407-v1:0">Mistral Large 2 (Latest)</option>
                                            <option value="mistral.mistral-large-2402-v1:0">Mistral Large</option>
                                        </optgroup>
                                        <optgroup label="Other">
                                            <option value="amazon.titan-text-express-v1">Titan Text Express</option>
                                        </optgroup>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-500 italic">Custom / Future Model ID</label>
                                    <input
                                        type="text"
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        placeholder="e.g. us.amazon.nova-pro-v1:0"
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>

                                <button
                                    onClick={async () => {
                                        if (!isTauri) {
                                            alert("AWS Bedrock testing requires the desktop app.");
                                            return;
                                        }
                                        try {
                                            const { BedrockProvider } = await import("../services/aiProvider");
                                            const provider = new BedrockProvider(awsAccessKey, awsSecretKey, awsRegion);
                                            const res = await provider.generateChat([{ role: "user", content: "Hello" }], selectedModel);
                                            const data = await res.json();
                                            if (data.error) throw new Error(data.error.message);
                                            alert("✅ Connection Successful!\n\nAI Response: " + data.choices[0].message.content);
                                        } catch (e) {
                                            alert("❌ Connection Failed:\n" + (e as Error).message);
                                        }
                                    }}
                                    className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-bold transition-all text-sm flex items-center justify-center gap-2"
                                >
                                    <span>⚡️</span> Test Bedrock Connection
                                </button>
                            </div>
                        )}

                        {activeTab === "custom" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Base URL</label>
                                    <input
                                        type="text"
                                        value={cBaseUrl}
                                        onChange={(e) => setCBaseUrl(e.target.value)}
                                        placeholder="https://api.groq.com/openai/v1"
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">API Key</label>
                                    <input
                                        type="password"
                                        value={cApiKey}
                                        onChange={(e) => setCApiKey(e.target.value)}
                                        placeholder="gsk-..."
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300">Custom Model ID</label>
                                    <input
                                        type="text"
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        placeholder="llama-3.3-70b-specdec"
                                        className="w-full bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                                    />
                                    <p className="text-xs text-gray-500 italic">Enter the exact model ID for your custom provider</p>
                                </div>
                            </div>
                        )}

                        {activeTab === "project" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="space-y-4">
                                    <div className="p-4 bg-violet-500/10 border border-violet-500/20 rounded-2xl flex items-start gap-4">
                                        <span className="text-xl">📁</span>
                                        <div>
                                            <div className="text-sm font-bold text-violet-400">Project Workspace</div>
                                            <div className="text-xs text-violet-400/80 mt-1 leading-relaxed">
                                                Select the directory where your generated projects will be built.
                                                If not set, it defaults to the application's local data folder.
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-300">Base Project Directory</label>
                                        <div className="flex gap-3">
                                            <input
                                                type="text"
                                                value={bPath}
                                                onChange={(e) => setBPath(e.target.value)}
                                                placeholder="/Users/username/Projects"
                                                className="flex-1 bg-[#252525] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all text-sm"
                                            />
                                            <button
                                                onClick={handleBrowse}
                                                disabled={!isTauri}
                                                className={`px-6 py-3 border border-white/10 rounded-xl font-bold transition-all text-sm whitespace-nowrap ${isTauri
                                                    ? "bg-white/5 hover:bg-white/10 text-white"
                                                    : "bg-white/5 text-gray-500 cursor-not-allowed"
                                                    }`}
                                            >
                                                Browse
                                            </button>
                                        </div>
                                        {!isTauri && (
                                            <p className="text-xs text-orange-400 mt-2 flex items-center gap-1.5 ml-1">
                                                <span>⚠️</span>
                                                Desktop App required to change project directory.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "install" && (
                            <div className="space-y-6 animate-slide-up">
                                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                                    <h3 className="text-lg font-bold text-white mb-2">How to Install the Desktop App</h3>
                                    <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                        To unlock full features like <strong>Project Building, Folder Selection, and AWS Bedrock</strong>,
                                        you need to run Autobuilder as a native desktop application.
                                    </p>

                                    <div className="space-y-4">
                                        <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Step 1: Build</div>
                                            <code className="text-sm text-green-400 font-mono">npm run tauri build</code>
                                        </div>

                                        <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Step 2: Locate</div>
                                            <p className="text-sm text-gray-300">
                                                The installer will be generated in:
                                                <br />
                                                <span className="text-white/60 font-mono text-xs">src-tauri/target/release/bundle/</span>
                                            </p>
                                        </div>

                                        <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                                            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Step 3: Run</div>
                                            <p className="text-sm text-gray-300">
                                                Open the <strong>.dmg</strong> (Mac) or <strong>.exe</strong> (Windows) file to install and run.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-10 py-6 border-t border-white/5 flex justify-end gap-3 bg-[#151515]">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 text-gray-500 hover:text-white font-bold transition-all text-sm"
                    >
                        Cancel Changes
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-10 py-3 bg-white text-black font-bold rounded-2xl shadow-xl hover:bg-white/90 transition-all active:scale-95 text-sm"
                    >
                        Save Preferences
                    </button>
                </div>
            </div>
        </div >
    );
};

export default SettingsModal;
