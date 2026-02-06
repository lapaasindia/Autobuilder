import { create } from "zustand";
import { TaskList, generateTaskList, QuestionnaireAnswers, getQuestionsForPrompt, detectProjectType } from "../types/questionnaire";
import { usePreviewStore } from "./previewStore"; // For resetting loading state
import { AIProvider, OllamaProvider, BedrockProvider, OpenAIProvider, AnthropicProvider, GoogleProvider } from "../services/aiProvider";
import { executionService, BuildLog } from "../services/executionService";
import { parseCodeBlocks } from "../services/codeParser";

interface Message {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    timestamp: Date;
    type?: "normal" | "prd" | "code" | "task_update";
}

// Dynamic question from AI
export interface AIQuestion {
    id: string;
    question?: string;
    title?: string;
    options: { id: string; label: string; description?: string }[];
    allowMultiple?: boolean;
    type?: "single" | "multi" | "text" | "scale";
}

// Brand Kit configuration
interface BrandKit {
    uiKit: string;
    colors: {
        primary: string;
        secondary: string;
        accent: string;
    };
    fonts: {
        heading: string;
        body: string;
    };
}

// AI Provider settings
export type AIProviderName = "ollama" | "bedrock" | "openai" | "anthropic" | "google" | "moonshot" | "custom" | "project" | "install";

interface CustomApiConfig {
    baseUrl: string;
    apiKey: string;
}

interface AwsCredentials {
    accessKey: string;
    secretKey: string;
    region: string;
}

// Build Phases
type BuildPhase = "idle" | "analyzing" | "analyzing_responses" | "questionnaire" | "branding" | "generating_prd" | "planning" | "building" | "complete";

// Views
type AppView = "welcome" | "project_history" | "active_project";

interface SavedProject {
    id: string;
    name: string;
    description: string;
    lastModified: Date;
    buildPhase: BuildPhase;
    messages: Message[];
    taskList: TaskList | null;
    brandKit: BrandKit | null;
    questionnaireAnswers: QuestionnaireAnswers;
    aiQuestions: AIQuestion[];
    currentQuestionIndex: number;
    questionRound: number;
    logs: BuildLog[];
}

interface ChatState {
    // Connection state
    isConnected: boolean;
    selectedModel: string;
    availableModels: string[];

    // AI Provider state
    aiProvider: AIProviderName;
    awsCredentials: AwsCredentials | null;
    openaiKey: string | null;
    anthropicKey: string | null;
    googleKey: string | null;
    moonshotKey: string | null;
    customApiConfig: CustomApiConfig | null;
    baseProjectPath: string | null;
    projectPath: string | null;

    // Project state
    hasStartedProject: boolean;
    projectName: string;
    initialPrompt: string;

    // Build phase
    buildPhase: BuildPhase;

    // AI-generated questions (iterative)
    aiQuestions: AIQuestion[];
    currentQuestionIndex: number;
    questionnaireAnswers: QuestionnaireAnswers;
    questionRound: number;

    // Brand Kit
    brandKit: BrandKit | null;

    // Task List
    taskList: TaskList | null;

    // Messages
    messages: Message[];
    isGenerating: boolean;
    abortController: AbortController | null;

    // Build Logs
    logs: BuildLog[];
    isProjectRunning: boolean;

    // Multi-project state
    projects: SavedProject[];
    currentView: AppView;
    activeProjectId: string | null;

    isFallback?: boolean;

    // Actions
    setConnected: (connected: boolean) => void;
    setSelectedModel: (model: string) => void;
    setAvailableModels: (models: string[]) => void;

    setAiProvider: (provider: AIProviderName) => void;
    setAwsCredentials: (creds: AwsCredentials) => void;
    setOpenaiKey: (key: string) => void;
    setAnthropicKey: (key: string) => void;
    setGoogleKey: (key: string) => void;
    setMoonshotKey: (key: string) => void;
    setCustomApiConfig: (config: CustomApiConfig) => void;
    setBaseProjectPath: (path: string | null) => void;
    setProjectPath: (path: string | null) => void;

    startProject: (prompt: string) => void;
    answerQuestion: (questionId: string, answer: string | string[]) => void;
    skipQuestions: () => void;

    setBrandKit: (brandKit: BrandKit) => void;
    skipBranding: () => void;

    setTaskList: (taskList: TaskList) => void;
    updateTaskStatus: (taskId: string, status: "pending" | "in_progress" | "complete" | "failed", subtaskId?: string) => void;

    sendMessage: (content: string) => Promise<void>;
    addMessage: (message: Omit<Message, "id" | "timestamp">) => void;
    stopGeneration: () => void;
    resetChat: () => void;

    // Execution actions
    runProject: () => Promise<void>;
    stopProject: () => Promise<void>;
    clearLogs: () => void;

    // Project Management actions
    setView: (view: AppView) => void;
    loadProject: (projectId: string) => void;
    deleteProject: (projectId: string) => void;
    createNewProject: () => void;
}

// Prompt for AI to generate relevant questions
const QUESTION_GENERATION_PROMPT = `You are a senior product architect. Your job is to ask HIGHLY SPECIFIC questions based on the user's project idea.

## YOUR PROCESS
1. **FIRST**: Carefully read and analyze the user's prompt. Identify the type of application, key features mentioned, and any gaps in the requirements.
2. **THEN**: Ask 2-4 questions that are DIRECTLY RELEVANT to what the user described. DO NOT ask generic questions.

## CRITICAL RULES
- **ANALYZE FIRST**: Before generating questions, identify: What type of app is this? What features are implied? What's missing?
- **BE SPECIFIC**: Your questions MUST reference details from the user's prompt. For example, if they say "crypto portfolio", ask about specific blockchains, not generic "what features do you want?"
- **NO GENERIC QUESTIONS**: NEVER ask "What features do you want?" or "What is your preferred tech stack?" These are lazy and unhelpful.
- **INFER INTENT**: If the user says "dashboard for my restaurant", ask about reservations, menu management, staff scheduling—things relevant to restaurants.

## EXAMPLES OF GOOD VS BAD

**User prompt**: "I want to build an e-commerce site for handmade jewelry"

❌ BAD (Generic):
- "What features do you want?"
- "What is your preferred design style?"

✅ GOOD (Specific):
- "How many product categories will you have? (Rings, Necklaces, Bracelets, etc.)"
- "Do you need inventory tracking for one-of-a-kind items vs. made-to-order pieces?"
- "Will you accept custom design requests from customers?"

---

**User prompt**: "Build me a task management app for my team"

❌ BAD (Generic):
- "What is your budget?"
- "Do you want a mobile app?"

✅ GOOD (Specific):
- "How does your team structure work? (Individuals, Sub-teams, Departments)"
- "Do you need time tracking on tasks or just status updates?"
- "Should tasks have dependencies (Task B blocked until Task A is done)?"

## RESPONSE FORMAT (STRICT JSON)
Respond with ONLY a valid JSON object:

If you need more info:
{
  "ready": false,
  "questions": [
    {
      "id": "unique_id",
      "question": "Your SPECIFIC question here?",
      "options": [
        {"id": "opt1", "label": "Option 1"},
        {"id": "opt2", "label": "Option 2"}
      ],
      "allowMultiple": true
    }
  ]
}

If you have enough info (after 2+ rounds):
{
  "ready": true,
  "summary": "Brief summary of what will be built..."
}

Remember: Your questions should make the user think "Wow, this AI really understands what I'm building!"`;

const CODE_GENERATION_PROMPT = `You are an expert React developer. Generate complete, runnable code for the current task.

Requirements:
1. Use React with TypeScript
2. Use TailwindCSS for styling  
3. Make it visually stunning with modern design
4. Include all necessary imports
5. Make components self-contained
6. IMPORTANT: If this is the first task (Project Setup), you MUST include a complete package.json and any other necessary config files (vite.config.ts, tsconfig.json).

Format each file with a clear filepath comment:
\`\`\`tsx
// filepath: src/components/ComponentName.tsx
[code here]
\`\`\`

Generate production-ready code, not placeholders.`;

const PRD_GENERATION_PROMPT = `You are a Lead Product Manager and Senior Architect.
Analyze the user's initial request, their answers to the questionnaire, and the selected brand identity.

Your goal is to create a COMPREHENSIVE Product Requirements Document (PRD) and a highly detailed implementation plan.

Tasks:
1.  **PRD (Markdown):** Create a detailed PRD. Include:
    *   **Project Overview:** High-level summary.
    *   **Core Features:** Detailed list of features with implementation details (e.g., "Use Zustand for state", "Supabase for auth").
    *   **Tech Stack:** (Confirm React/Vite/Tailwind + any others).
    *   **User Flow:** Step-by-step user journey.
    *   **Data Structure:** Basic schema or state shape.

2.  **Implementation Checklist (JSON):**
    *   Break the project down into 8-10 distinct, executable TASKS.
    *   **CRITICAL:** EACH TASK MUST BE GRANULAR.
    *   BAD: "Build Login"
    *   GOOD: "Create Login Form Component", "Implement Form Validation", "Integrate Auth API"
    *   Start with "Project Foundation" (Setup + UI Kit).
    *   End with "Polish & Launch".
    *   Include tasks for specific features mentioned (e.g., "Setup WebSocket" for realtime, "Stripe integration" for payments).

Response Format (JSON ONLY):
{
  "prd": "# Project Name\\n\\n## Overview\\n...",
  "taskList": [
    {
      "id": "task_1",
      "title": "Project Foundation",
      "subtasks": [
        { "id": "sub_1", "title": "Initialize Vite + React + TS project" },
        { "id": "sub_2", "title": "Configure TailwindCSS with brand colors" },
        { "id": "sub_3", "title": "Install Lucide React icons" }
      ]
    },
    ...
  ]
}`; // Default brand kit
const DEFAULT_BRAND_KIT: BrandKit = {
    uiKit: "shadcn",
    colors: {
        primary: "#0ea5e9",
        secondary: "#0284c7",
        accent: "#38bdf8",
    },
    fonts: {
        heading: "Inter",
        body: "Inter",
    },
};

// Provider factory
function getProvider(state: ChatState): AIProvider {
    switch (state.aiProvider) {
        case "bedrock":
            if (state.awsCredentials) {
                return new BedrockProvider(
                    state.awsCredentials.accessKey,
                    state.awsCredentials.secretKey,
                    state.awsCredentials.region
                );
            }
            break;
        case "openai":
            if (state.openaiKey) {
                return new OpenAIProvider(state.openaiKey);
            }
            break;
        case "anthropic":
            if (state.anthropicKey) {
                return new AnthropicProvider(state.anthropicKey);
            }
            break;
        case "custom":
            if (state.customApiConfig) {
                return new OpenAIProvider(state.customApiConfig.apiKey, state.customApiConfig.baseUrl);
            }
            break;
        case "google":
            if (state.googleKey) {
                return new GoogleProvider(state.googleKey);
            }
            break;
        case "moonshot":
            if (state.moonshotKey) {
                const key = state.moonshotKey;
                const isNvidia = key.startsWith("nvapi-");
                // NVIDIA NIM endpoint vs Official Moonshot
                const baseUrl = isNvidia
                    ? "https://integrate.api.nvidia.com/v1"
                    : "https://api.moonshot.ai/v1";

                return new OpenAIProvider(key, baseUrl);
            }
            break;
    }
    return new OllamaProvider();
}

export const useChatStore = create<ChatState>((set, get) => ({
    // Initial state
    isConnected: false,
    selectedModel: localStorage.getItem("selected_model") || "qwen2.5-coder:32b-instruct-q4_K_M",
    availableModels: [],

    aiProvider: (localStorage.getItem("ai_provider") as AIProviderName) || "ollama",
    awsCredentials: JSON.parse(localStorage.getItem("aws_creds") || "null"),
    openaiKey: localStorage.getItem("openai_key") || null,
    anthropicKey: localStorage.getItem("anthropic_key") || null,
    googleKey: localStorage.getItem("google_key") || null,
    moonshotKey: localStorage.getItem("moonshot_key") || null,
    customApiConfig: JSON.parse(localStorage.getItem("custom_api_config") || "null"),
    baseProjectPath: localStorage.getItem("base_project_path") || null,
    projectPath: null,

    hasStartedProject: false,
    projectName: "",
    initialPrompt: "",

    buildPhase: "idle",

    aiQuestions: [],
    currentQuestionIndex: 0,
    questionnaireAnswers: {},
    questionRound: 0,

    brandKit: null,

    taskList: null,

    messages: [],
    logs: [],
    isProjectRunning: false,
    isGenerating: false,
    abortController: null,
    isFallback: false,

    currentView: "welcome",
    activeProjectId: null,
    projects: JSON.parse(localStorage.getItem("autobuilder_projects") || "[]"),

    // Connection actions
    setConnected: (connected) => set({ isConnected: connected }),
    setSelectedModel: (model) => {
        set({ selectedModel: model });
        localStorage.setItem("selected_model", model);
    },
    setAvailableModels: (models) => set({ availableModels: models }),

    setAiProvider: (provider) => {
        const currentModel = get().selectedModel;
        set({ aiProvider: provider });
        localStorage.setItem("ai_provider", provider);
        const isLikelyIncompatible =
            (provider === "openai" && !currentModel.startsWith("gpt") && !currentModel.startsWith("o1")) ||
            (provider === "anthropic" && !currentModel.includes("claude")) ||
            (provider === "bedrock" && !currentModel.includes(".") && !currentModel.includes(":")) ||
            (provider === "ollama" && !currentModel.includes(":")) ||
            (provider === "moonshot" && !currentModel.startsWith("moonshot"));

        if (isLikelyIncompatible) {
            switch (provider) {
                case "bedrock":
                    set({ selectedModel: "anthropic.claude-3-5-sonnet-20241022-v2:0" });
                    break;
                case "openai":
                    set({ selectedModel: "gpt-4o" });
                    break;
                case "anthropic":
                    set({ selectedModel: "claude-3-5-sonnet-20241022" });
                    break;
                case "ollama":
                    set({ selectedModel: get().availableModels[0] || "qwen2.5-coder:32b-instruct-q4_K_M" });
                    break;
                case "moonshot":
                    set({ selectedModel: "moonshot-v1-8k" });
                    break;
            }
        }
    },

    setAwsCredentials: (creds) => {
        set({ awsCredentials: creds });
        localStorage.setItem("aws_creds", JSON.stringify(creds));
    },

    setOpenaiKey: (key) => {
        set({ openaiKey: key });
        localStorage.setItem("openai_key", key);
    },

    setAnthropicKey: (key) => {
        set({ anthropicKey: key });
        localStorage.setItem("anthropic_key", key);
    },

    setMoonshotKey: (key) => {
        set({ moonshotKey: key });
        localStorage.setItem("moonshot_key", key);
    },

    setCustomApiConfig: (config) => {
        set({ customApiConfig: config });
        localStorage.setItem("custom_api_config", JSON.stringify(config));
    },

    setBaseProjectPath: (path) => {
        set({ baseProjectPath: path });
        if (path) {
            localStorage.setItem("base_project_path", path);
        } else {
            localStorage.removeItem("base_project_path");
        }
    },

    setProjectPath: (path) => set({ projectPath: path }),

    // Project start - AI analyzes and generates questions
    startProject: async (prompt) => {
        const projectId = crypto.randomUUID();
        const projectName = prompt.slice(0, 30).trim() || "New Project";

        set({
            hasStartedProject: true,
            activeProjectId: projectId,
            currentView: "active_project",
            projectName,
            initialPrompt: prompt,
            buildPhase: "analyzing",
            aiQuestions: [],
            currentQuestionIndex: 0,
            questionnaireAnswers: {},
            questionRound: 1,
            brandKit: null,
            messages: [{
                id: crypto.randomUUID(),
                role: "user",
                content: prompt,
                timestamp: new Date(),
            }],
        });

        // Save initial state to project list
        const newProject: SavedProject = {
            id: projectId,
            name: projectName,
            description: prompt,
            lastModified: new Date(),
            buildPhase: "analyzing",
            messages: get().messages,
            taskList: null,
            brandKit: null,
            questionnaireAnswers: {},
            aiQuestions: [],
            currentQuestionIndex: 0,
            questionRound: 1,
            logs: [],
        };

        set(state => {
            const projects = [newProject, ...state.projects];
            localStorage.setItem("autobuilder_projects", JSON.stringify(projects));
            return { projects };
        });

        // Generate first round of questions
        await generateQuestions(get, set, prompt, {});
    },

    // Answer a question and move to next (or get more questions)
    answerQuestion: async (questionId, answer) => {
        const { aiQuestions, currentQuestionIndex, questionnaireAnswers, initialPrompt } = get();

        const newAnswers = { ...questionnaireAnswers, [questionId]: answer };
        set({ questionnaireAnswers: newAnswers });

        // Move to next question in current set
        if (currentQuestionIndex < aiQuestions.length - 1) {
            set({ currentQuestionIndex: currentQuestionIndex + 1 });
        } else {
            // All current questions answered
            const { isFallback } = get();

            if (isFallback) {
                // If using fallback questions, move directly to branding after finishing them
                // Do NOT generate more questions to avoid looping
                set({ buildPhase: "branding", currentQuestionIndex: 0 });
            } else {
                // Determine if we should ask more AI questions
                // Cap at 5 rounds to prevent infinite loops, but encourage AI to stop earlier via "ready": true
                if (get().questionRound >= 5) {
                    set({ buildPhase: "branding", currentQuestionIndex: 0 });
                } else {
                    set({ buildPhase: "analyzing_responses", currentQuestionIndex: 0 });
                    await generateQuestions(get, set, initialPrompt, newAnswers);
                }
            }
        }
    },

    skipQuestions: () => {
        set({ buildPhase: "branding", aiQuestions: [], currentQuestionIndex: 0 });
    },

    setBrandKit: (brandKit) => {
        const { addMessage } = get();
        set({ brandKit, buildPhase: "planning" });

        addMessage({
            role: "assistant",
            content: `🎨 **Brand Kit Selected:**\n- UI: ${brandKit.uiKit}\n- Primary: ${brandKit.colors.primary}\n- Font: ${brandKit.fonts.heading}`,
            type: "normal",
        });

        // Start PRD Generation Phase
        set({ buildPhase: "generating_prd" });
        generatePRD(get, set);
    },

    skipBranding: () => {
        const { addMessage } = get();
        set({ brandKit: DEFAULT_BRAND_KIT, buildPhase: "planning" });

        addMessage({
            role: "assistant",
            content: "Using default styling. Let me create your build plan...",
            type: "normal",
        });

        // Start PRD Generation Phase
        set({ buildPhase: "generating_prd" });
        generatePRD(get, set);
    },

    setTaskList: (taskList) => set({ taskList }),

    updateTaskStatus: (taskId, status, subtaskId) => {
        const { taskList } = get();
        if (!taskList) return;

        const updatedTasks = taskList.tasks.map(task => {
            if (task.id === taskId) {
                if (subtaskId) {
                    return {
                        ...task,
                        subtasks: task.subtasks.map(sub =>
                            sub.id === subtaskId ? { ...sub, status } : sub
                        ),
                    };
                }
                return { ...task, status };
            }
            return task;
        });

        set({
            taskList: { ...taskList, tasks: updatedTasks },
        });
    },

    addMessage: (message) => {
        set((state) => ({
            messages: [
                ...state.messages,
                {
                    ...message,
                    id: crypto.randomUUID(),
                    timestamp: new Date(),
                },
            ],
        }));
    },

    sendMessage: async (content) => {
        const {
            selectedModel,
            messages,
            addMessage,
            buildPhase,
            taskList,
        } = get();

        addMessage({ role: "user", content });

        const lowerContent = content.toLowerCase().trim();
        if (buildPhase === "planning" && (lowerContent === "start" || lowerContent === "build" || lowerContent === "go")) {
            set({ buildPhase: "building" });

            if (taskList && taskList.tasks.length > 0) {
                await executeTasks(get, set);
            }
            return;
        }

        if (buildPhase === "building" || buildPhase === "complete") {
            const controller = new AbortController();
            set({ isGenerating: true, abortController: controller });

            try {
                const provider = getProvider(get());
                const response = await provider.generateChat(
                    [
                        { role: "system", content: CODE_GENERATION_PROMPT },
                        ...messages.slice(-10).map(m => ({
                            role: m.role as any,
                            content: m.content,
                        })),
                        { role: "user", content },
                    ],
                    selectedModel,
                    true,
                    controller.signal
                );

                await streamResponse(response, set, "code");
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    addMessage({
                        role: "assistant",
                        content: `Error: ${(err as Error).message}`,
                    });
                }
            } finally {
                set({ isGenerating: false, abortController: null });
            }
        }
    },

    stopGeneration: () => {
        const { abortController } = get();
        if (abortController) {
            abortController.abort();
            set({ isGenerating: false, abortController: null });

            // Reset preview loading state
            usePreviewStore.getState().setLoading(false);
        }
    },

    resetChat: () => {
        set({
            hasStartedProject: false,
            projectName: "",
            initialPrompt: "",
            buildPhase: "idle",
            aiQuestions: [],
            currentQuestionIndex: 0,
            questionnaireAnswers: {},
            questionRound: 0,
            brandKit: null,
            taskList: null,
            messages: [],
            logs: [],
            isProjectRunning: false,
            isGenerating: false,
            abortController: null,
        });
    },

    runProject: async () => {
        const { projectName } = get();
        const projectPath = `generated-projects/${projectName.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
        try {
            await executionService.runProject(projectPath);
            set({ isProjectRunning: true });
        } catch (err) {
            console.error(err);
        }
    },

    stopProject: async () => {
        try {
            await executionService.stopProject();
            set({ isProjectRunning: false });
        } catch (err) {
            console.error(err);
        }
    },

    setGoogleKey: (key: string) => {
        localStorage.setItem("google_key", key);
        set({ googleKey: key });
    },

    clearLogs: () => set({ logs: [] }),

    setView: (view) => set({ currentView: view }),

    createNewProject: () => {
        get().stopGeneration();
        set({
            hasStartedProject: false,
            activeProjectId: null,
            currentView: "welcome",
            projectName: "",
            initialPrompt: "",
            buildPhase: "idle",
            aiQuestions: [],
            currentQuestionIndex: 0,
            questionnaireAnswers: {},
            questionRound: 0,
            brandKit: null,
            taskList: null,
            messages: [],
            logs: [],
        });
    },

    loadProject: (projectId) => {
        const project = get().projects.find(p => p.id === projectId);
        if (!project) return;

        get().stopGeneration();

        set({
            activeProjectId: projectId,
            currentView: "active_project",
            hasStartedProject: true,
            projectName: project.name,
            initialPrompt: project.description,
            buildPhase: project.buildPhase,
            messages: project.messages,
            taskList: project.taskList,
            brandKit: project.brandKit,
            questionnaireAnswers: project.questionnaireAnswers,
            aiQuestions: project.aiQuestions,
            currentQuestionIndex: project.currentQuestionIndex,
            questionRound: project.questionRound,
            logs: project.logs,
        });
    },

    deleteProject: (projectId) => {
        set(state => {
            const projects = state.projects.filter(p => p.id !== projectId);
            localStorage.setItem("autobuilder_projects", JSON.stringify(projects));

            if (state.activeProjectId === projectId) {
                return {
                    projects,
                    hasStartedProject: false,
                    activeProjectId: null,
                    currentView: "welcome"
                };
            }
            return { projects };
        });
    },
}));

// Initialize execution service listeners
executionService.onLog((log) => {
    useChatStore.setState((state) => ({
        logs: [...state.logs.slice(-500), log] // Keep last 500 logs
    }));
});


// Generate questions from AI (iteratively)
async function generateQuestions(
    get: () => ChatState,
    set: (partial: Partial<ChatState> | ((state: ChatState) => Partial<ChatState>)) => void,
    prompt: string,
    currentAnswers: QuestionnaireAnswers
) {
    const { selectedModel, addMessage, questionRound } = get();
    const controller = new AbortController();
    set({ isGenerating: true, abortController: controller });

    // Format current answers for context
    const answersContext = Object.keys(currentAnswers).length > 0
        ? `\n\nUser has already answered:\n${Object.entries(currentAnswers)
            .map(([q, a]) => `- ${q}: ${Array.isArray(a) ? a.join(", ") : a}`)
            .join("\n")}`
        : "";

    try {
        const provider = getProvider(get());
        const response = await provider.generateChat(
            [
                { role: "system", content: QUESTION_GENERATION_PROMPT },
                {
                    role: "user",
                    content: `The user wants to build: "${prompt}"${answersContext}\n\nThis is question round ${questionRound}. ${questionRound >= 3 ? "You probably have enough info now - consider marking ready: true." : "Generate relevant clarifying questions."}`
                },
            ],
            selectedModel,
            false,
            controller.signal
        );

        const data = await response.json();

        // Standardize response content across providers
        const aiResponse = extractContent(data);

        if (!aiResponse) {
            throw new Error("Empty response from AI provider");
        }

        // Log response for debugging
        console.log("AI Questionnaire Response:", aiResponse);
        get().logs.push({
            id: crypto.randomUUID(),
            timestamp: new Date(),
            type: "info",
            message: `AI Response received (${aiResponse.length} chars). Parsing...`,
        });

        // Parse AI response
        const parsed = parseAIResponse(aiResponse);

        if (parsed.ready) {
            set({
                buildPhase: "branding",
                isGenerating: false,
                abortController: null,
            });

            addMessage({
                role: "assistant",
                content: `Great! I understand what you need. ${parsed.summary || ""}\n\nNow let's customize your app's look and feel...`,
                type: "normal",
            });
        } else if (parsed.questions && parsed.questions.length > 0) {
            set({
                aiQuestions: parsed.questions,
                currentQuestionIndex: 0,
                buildPhase: "questionnaire",
                questionRound: questionRound + 1,
                isGenerating: false,
                abortController: null,
            });

            if (questionRound === 1) {
                addMessage({
                    role: "assistant",
                    content: "I have a few clarifying questions to help me build exactly what you need:",
                    type: "normal",
                });
            }
        } else {
            // If it failed to generate questions, don't just skip to branding.
            // Try fallback questions or tell the user we need more info.
            addMessage({
                role: "assistant",
                content: "I'm still trying to understand your project details. Could you tell me more about the main features you envision?",
                type: "normal",
            });
            set({ buildPhase: "idle", isGenerating: false, abortController: null });
        }

    } catch (err) {
        if ((err as Error).name !== "AbortError") {
            // Fallback to local deterministic questions if AI fails
            console.warn("AI Generation failed, falling back to local questions:", err);

            const localQuestions = getQuestionsForPrompt(prompt);
            const detectedType = detectProjectType(prompt);

            // Critical: If we detected a type and skipped the question, we MUST record the answer
            const implicitAnswers = detectedType ? { project_type: detectedType } : {};

            set({
                aiQuestions: localQuestions as unknown as AIQuestion[],
                currentQuestionIndex: 0,
                buildPhase: "questionnaire",
                questionnaireAnswers: implicitAnswers as QuestionnaireAnswers,
                questionRound: 1,
                isGenerating: false,
                abortController: null,
                isFallback: true,
            });

            addMessage({
                role: "assistant",
                content: `I'm having trouble connecting to the AI brain right now (${(err as Error).message}), but I can still help you build this! I've prepared some standard questions to get us started.`,
                type: "normal",
            });
        }
    }
}

function extractContent(data: any): string {
    if (!data) return "";

    // 1. Standard choices/message format (OpenAI, Gemini formatted, Bedrock formatted)
    if (data.choices?.[0]?.message?.content) {
        return data.choices[0].message.content;
    }

    // 2. Ollama format
    if (data.message?.content) {
        return data.message.content;
    }

    // 3. Anthropic format
    if (Array.isArray(data.content)) {
        return data.content.map((c: any) => c.text || "").join("");
    }

    // 4. Fallbacks for various Bedrock styles
    if (data.completion) return data.completion;
    if (data.results?.[0]?.outputText) return data.results[0].outputText;

    return typeof data === "string" ? data : "";
}

// Parse AI response (ready or questions)
function parseAIResponse(response: string): { ready: boolean; summary?: string; questions?: AIQuestion[] } {
    try {
        // Find JSON block
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);

            if (parsed.ready) {
                return { ready: true, summary: parsed.summary };
            }

            if (parsed.questions && Array.isArray(parsed.questions)) {
                return {
                    ready: false,
                    questions: parsed.questions.map((q: any, idx: number) => ({
                        id: q.id || `q${idx}`,
                        question: q.question,
                        options: (q.options || []).map((o: any, oIdx: number) => ({
                            id: o.id || `opt${oIdx}`,
                            label: o.label || String(o),
                            description: o.description || "",
                        })),
                        allowMultiple: q.allowMultiple || false,
                    })),
                };
            }
        }
    } catch (e) {
        console.error("Failed to parse AI response:", e);
    }
    return { ready: false, questions: [] };
}

// Generate Detailed PRD and Task List using AI
async function generatePRD(
    get: () => ChatState,
    set: (partial: Partial<ChatState> | ((state: ChatState) => Partial<ChatState>)) => void
) {
    const { initialPrompt, questionnaireAnswers, brandKit, selectedModel, addMessage } = get();
    const controller = new AbortController();
    set({ isGenerating: true, abortController: controller });

    addMessage({
        role: "assistant",
        content: "Drafting your Product Requirements Document (PRD) and implementation checklist...",
        type: "normal",
    });

    // Build context from answers
    const answersContext = Object.entries(questionnaireAnswers)
        .map(([q, a]) => `- ${q}: ${Array.isArray(a) ? a.join(", ") : a}`)
        .join("\n");

    const brandContext = brandKit
        ? `Brand Identity:\n- Style: ${brandKit.uiKit}\n- Colors: ${brandKit.colors.primary}, ${brandKit.colors.secondary}`
        : "Default Branding";

    try {
        const provider = getProvider(get());
        const response = await provider.generateChat(
            [
                { role: "system", content: PRD_GENERATION_PROMPT },
                {
                    role: "user",
                    content: `Project Request: "${initialPrompt}"\n\nQuestionnaire Answers:\n${answersContext}\n\n${brandContext}`
                },
            ],
            selectedModel,
            false,
            controller.signal
        );

        const data = await response.json();
        const aiResponse = extractContent(data);

        if (!aiResponse) throw new Error("Empty response from AI");

        // Parse JSON
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);

            if (parsed.prd && parsed.taskList) {
                // Success
                set({
                    taskList: {
                        projectName: initialPrompt.slice(0, 30),
                        tasks: parsed.taskList,
                        currentTask: null,
                        generatedFiles: []
                    },
                    buildPhase: "planning",
                    isGenerating: false,
                    abortController: null
                });

                // Display PRD
                addMessage({
                    role: "assistant",
                    content: parsed.prd,
                    type: "prd",
                });

                // Display Checklist
                addMessage({
                    role: "assistant",
                    content: formatTaskListMessage({
                        projectName: initialPrompt,
                        tasks: parsed.taskList,
                        currentTask: null,
                        generatedFiles: []
                    }),
                    type: "prd", // Use PRD type for checklist too for now
                });

                addMessage({
                    role: "assistant",
                    content: "Please review the PRD above. If it looks good, click **Start Building**.",
                    type: "normal",
                });
                return;
            }
        }

        throw new Error("Failed to parse PRD JSON");

    } catch (err) {
        console.error("PRD Generation Failed:", err);
        // Fallback to local generation if AI fails
        set({ buildPhase: "planning", isGenerating: false, abortController: null });

        const localTaskList = generateTaskList(initialPrompt, questionnaireAnswers);
        set({ taskList: localTaskList });

        addMessage({
            role: "assistant",
            content: "I couldn't generate the full detailed PRD due to an error, but I've created a standard build plan for you.",
            type: "normal",
        });

        addMessage({
            role: "assistant",
            content: formatTaskListMessage(localTaskList),
            type: "prd",
        });
    }
}

// Execute tasks one by one
async function executeTasks(
    get: () => ChatState,
    set: (partial: Partial<ChatState> | ((state: ChatState) => Partial<ChatState>)) => void
) {
    const { taskList, selectedModel, addMessage, brandKit, projectName } = get();
    const updateTaskStatus = get().updateTaskStatus;
    if (!taskList) return;

    const brandContext = brandKit
        ? `\n\nBrand Kit:\n- UI Library: ${brandKit.uiKit}\n- Primary color: ${brandKit.colors.primary}\n- Secondary: ${brandKit.colors.secondary}\n- Accent: ${brandKit.colors.accent}\n- Heading font: ${brandKit.fonts.heading}\n- Body font: ${brandKit.fonts.body}`
        : "";

    try {
        // Step 0: Setup project directory
        const projectPath = await executionService.setupProject(projectName, get().baseProjectPath);
        set({ projectPath });

        addMessage({
            role: "assistant",
            content: `📁 **Project directory created:** \`${projectPath}\``,
            type: "task_update",
        });

        for (const task of taskList.tasks) {
            updateTaskStatus(task.id, "in_progress");

            set({
                taskList: {
                    ...get().taskList!,
                    currentTask: task.id,
                },
            });

            addMessage({
                role: "assistant",
                content: `🚀 **Starting task:** ${task.title}`,
                type: "task_update",
            });

            for (const subtask of task.subtasks) {
                // Check if already done (if resuming)
                if (subtask.status === "complete") continue;

                updateTaskStatus(task.id, "in_progress", subtask.id);

                addMessage({
                    role: "assistant",
                    content: `⚡ **${subtask.title}**`,
                    type: "task_update",
                });

                const controller = new AbortController();
                set({ isGenerating: true, abortController: controller });

                try {
                    const provider = getProvider(get());
                    const response = await provider.generateChat(
                        [
                            { role: "system", content: CODE_GENERATION_PROMPT + brandContext },
                            { role: "user", content: `Complete this subtask: ${subtask.title}\n\nContext: This is part of "${task.title}" for building the user's app.` },
                        ],
                        selectedModel,
                        true,
                        controller.signal
                    );

                    // Check for error response before streaming
                    if (!response.ok) {
                        const errorBody = await response.text();
                        try {
                            const errorJson = JSON.parse(errorBody);
                            throw new Error(errorJson.error?.message || `API Error: ${response.status}`);
                        } catch {
                            throw new Error(`API Error (${response.status}): ${errorBody || 'Unknown error'}`);
                        }
                    }

                    const content = await streamResponse(response, set, "code");

                    // Step 1: Parse and write code blocks to disk
                    const files = parseCodeBlocks(content);
                    for (const file of files) {
                        await executionService.writeFile(projectPath, file.path, file.content);
                        addMessage({
                            role: "assistant",
                            content: `📄 **Saved file:** \`${file.path}\``,
                            type: "task_update",
                        });
                    }

                    const updatedTaskList = get().taskList;
                    if (updatedTaskList) {
                        const updatedTask = updatedTaskList.tasks.find(t => t.id === task.id);
                        if (updatedTask) {
                            const subtaskToUpdate = updatedTask.subtasks.find(s => s.id === subtask.id);
                            if (subtaskToUpdate) {
                                subtaskToUpdate.status = "complete";
                            }
                        }
                        set({ taskList: { ...updatedTaskList } });
                    }

                } catch (err) {
                    if ((err as Error).name === "AbortError") {
                        addMessage({ role: "assistant", content: "Build stopped by user." });
                        set({ isGenerating: false, abortController: null, buildPhase: "planning" });
                        return;
                    }
                    updateTaskStatus(task.id, "failed", subtask.id);
                }
            }

            updateTaskStatus(task.id, "complete");
        }

        // Step 2: Install dependencies
        addMessage({
            role: "assistant",
            content: "📦 **Installing dependencies...** This may take a minute.",
            type: "task_update",
        });
        await executionService.installDependencies(projectPath);

        set({
            buildPhase: "complete",
            isGenerating: false,
            abortController: null,
            taskList: {
                ...get().taskList!,
                currentTask: null,
            },
        });

        addMessage({
            role: "assistant",
            content: "✅ **Build complete!** Your app is ready and dependencies are installed.",
            type: "task_update",
        });

        // Step 3: Offer to run
        const isWebMode = projectPath.startsWith("vfs://");
        const runMessage = isWebMode
            ? "🚀 **Project is ready!** Click the **Run App** button in the top right to verify your build."
            : `🚀 **Project is ready!** To start it, run:\n\`\`\`bash\ncd ${projectPath} && npm run dev\n\`\`\``;

        addMessage({
            role: "assistant",
            content: runMessage,
            type: "normal",
        });

    } catch (error) {
        console.error("Project build failed:", error);
        const errorMessage = error instanceof Error
            ? error.message
            : (typeof error === 'string' ? error : 'An unknown error occurred');
        addMessage({
            role: "assistant",
            content: `❌ **Project build failed:** ${errorMessage}`,
            type: "task_update",
        });
        set({ isGenerating: false, abortController: null });

        // Reset preview loading state
        usePreviewStore.getState().setLoading(false);
        usePreviewStore.getState().setError(errorMessage);
    }
}

// Stream response
async function streamResponse(
    response: Response,
    setState: (partial: Partial<ChatState> | ((state: ChatState) => Partial<ChatState>)) => void,
    msgType: "normal" | "code" | "prd" | "task_update" = "normal"
): Promise<string> {
    const reader = response.body?.getReader();
    if (!reader) return "";

    const decoder = new TextDecoder();
    let assistantContent = "";
    const assistantMsgId = crypto.randomUUID();

    setState((state: ChatState) => ({
        messages: [
            ...state.messages,
            {
                id: assistantMsgId,
                role: "assistant" as const,
                content: "",
                timestamp: new Date(),
                type: msgType,
            },
        ],
    }));

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);

        // Handle different stream formats (Ollama vs Bedrock)
        const lines = chunk.split("\n").filter(Boolean);
        for (const line of lines) {
            try {
                const json = JSON.parse(line);
                let content = "";

                // OpenAI format
                if (json.choices?.[0]?.delta?.content) {
                    content = json.choices[0].delta.content;
                }
                // Anthropic format
                else if (json.type === "content_block_delta") {
                    content = json.delta?.text || "";
                }
                // Ollama format
                else if (json.message?.content) {
                    content = json.message.content;
                }
                // Bedrock alternate format
                else if (json.completion) {
                    content = json.completion;
                }
                // Choices message format (Bedrock non-stream)
                else if (json.choices?.[0]?.message?.content) {
                    content = json.choices[0].message.content;
                }

                if (content) {
                    assistantContent += content;
                    setState((state: ChatState) => ({
                        messages: state.messages.map((m) =>
                            m.id === assistantMsgId
                                ? { ...m, content: assistantContent }
                                : m
                        ),
                    }));
                }
            } catch {
                // If it's not JSON, it might be raw text from a different stream type
                if (!chunk.startsWith('{')) {
                    assistantContent += chunk;
                    setState((state: ChatState) => ({
                        messages: state.messages.map((m) =>
                            m.id === assistantMsgId
                                ? { ...m, content: assistantContent }
                                : m
                        ),
                    }));
                    break;
                }
            }
        }
    }

    return assistantContent;
}

// Format task list as markdown
function formatTaskListMessage(taskList: TaskList): string {
    let content = "## 📋 Build Plan\n\n";

    taskList.tasks.forEach((task, i) => {
        content += `### ${i + 1}. ${task.title}\n`;
        task.subtasks.forEach((sub) => {
            content += `- [ ] ${sub.title}\n`;
        });
        content += "\n";
    });

    return content;
}
