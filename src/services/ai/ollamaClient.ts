/**
 * Ollama Client for AutoBuilder
 * Handles communication with the local Ollama server for AI code generation
 */

const OLLAMA_BASE_URL = "http://localhost:11434";
const DEFAULT_MODEL = "qwen2.5-coder:32b-instruct-q4_K_M";

export interface Message {
    role: "system" | "user" | "assistant";
    content: string;
}

export interface OllamaResponse {
    model: string;
    created_at: string;
    message: Message;
    done: boolean;
    total_duration?: number;
    load_duration?: number;
    prompt_eval_count?: number;
    eval_count?: number;
}

export interface ChatOptions {
    model?: string;
    temperature?: number;
    stream?: boolean;
    system?: string;
}

/**
 * Check if Ollama is running and accessible
 */
export async function checkOllamaHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        return response.ok;
    } catch {
        return false;
    }
}

/**
 * Get list of available models
 */
export async function getAvailableModels(): Promise<string[]> {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        const data = await response.json();
        return data.models?.map((m: { name: string }) => m.name) || [];
    } catch (error) {
        console.error("Failed to get models:", error);
        return [];
    }
}

/**
 * Send a chat message and get a response (non-streaming)
 */
export async function chat(
    messages: Message[],
    options: ChatOptions = {}
): Promise<string> {
    const { model = DEFAULT_MODEL, temperature = 0.7, system } = options;

    const messagesWithSystem = system
        ? [{ role: "system" as const, content: system }, ...messages]
        : messages;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model,
            messages: messagesWithSystem,
            stream: false,
            options: {
                temperature,
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`Ollama request failed: ${response.statusText}`);
    }

    const data: OllamaResponse = await response.json();
    return data.message.content;
}

/**
 * Send a chat message and stream the response
 */
export async function* chatStream(
    messages: Message[],
    options: ChatOptions = {}
): AsyncGenerator<string, void, unknown> {
    const { model = DEFAULT_MODEL, temperature = 0.7, system } = options;

    const messagesWithSystem = system
        ? [{ role: "system" as const, content: system }, ...messages]
        : messages;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model,
            messages: messagesWithSystem,
            stream: true,
            options: {
                temperature,
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`Ollama request failed: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No response body");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
            if (line.trim()) {
                try {
                    const data: OllamaResponse = JSON.parse(line);
                    if (data.message?.content) {
                        yield data.message.content;
                    }
                } catch {
                    // Skip invalid JSON lines
                }
            }
        }
    }
}

/**
 * System prompt for code generation
 */
export const CODE_GENERATION_SYSTEM_PROMPT = `You are AutoBuilder, an expert AI coding assistant specialized in building web and mobile applications.

Your capabilities:
- Generate complete, production-ready React/Vite web applications
- Create React Native/Expo mobile applications
- Write clean, modern TypeScript code with proper types
- Use TailwindCSS for styling with beautiful, responsive designs
- Implement proper component architecture and state management

When generating code:
1. Always provide complete, runnable code - never use placeholders
2. Use modern React patterns (hooks, functional components)
3. Apply beautiful, polished UI designs with smooth animations
4. Include proper error handling and loading states
5. Write accessible, semantic HTML

Respond with structured code blocks using markdown. For each file, specify the path:

\`\`\`tsx
// filepath: src/components/Example.tsx
import React from 'react';

const Example = () => {
  return <div>Example</div>;
};

export default Example;
\`\`\`

Be creative, helpful, and always aim to exceed expectations with beautiful, functional code.`;
