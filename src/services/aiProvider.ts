import { invoke } from "@tauri-apps/api/core";

export interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

export interface AIProvider {
    name: string;
    generateChat(messages: Message[], model: string, stream?: boolean, signal?: AbortSignal): Promise<Response>;
}

export class OllamaProvider implements AIProvider {
    name = "ollama";
    private baseUrl: string;

    constructor(baseUrl: string = "http://localhost:11434") {
        this.baseUrl = baseUrl;
    }

    async generateChat(messages: Message[], model: string, stream: boolean = false, signal?: AbortSignal): Promise<Response> {
        return fetch(`${this.baseUrl}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model,
                messages,
                stream,
            }),
            signal,
        });
    }
}

export class BedrockProvider implements AIProvider {
    name = "bedrock";
    private accessKey: string;
    private secretKey: string;
    private region: string;

    constructor(accessKey: string, secretKey: string, region: string) {
        this.accessKey = accessKey;
        this.secretKey = secretKey;
        this.region = region;
    }

    async generateChat(messages: Message[], model: string, stream: boolean = false): Promise<Response> {
        // Prepare prompt for Bedrock
        const systemMsg = messages.find(m => m.role === "system")?.content;
        const filteredMessages = messages.filter(m => m.role !== "system");

        // Simple prompt construction for the backend to handle
        const prompt = systemMsg
            ? `System: ${systemMsg}\n\n${filteredMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n")}`
            : filteredMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");

        if (stream) {
            console.warn("Streaming is not yet fully implemented for Bedrock in this prototype. Falling back to non-streaming.");
        }

        try {
            // Check if we are in Tauri
            const isTauri = typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__;

            if (!isTauri) {
                // Browser Mode: Use local proxy
                const res = await fetch("/api/bedrock", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        accessKey: this.accessKey,
                        secretKey: this.secretKey,
                        region: this.region,
                        modelId: model,
                        prompt: prompt
                    })
                });

                if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    throw new Error(err.error?.message || `Proxy Error: ${res.statusText}`);
                }

                const data = await res.json();
                return new Response(JSON.stringify({
                    choices: [{
                        message: {
                            role: "assistant",
                            content: data.content
                        }
                    }]
                }));
            }

            const result: { content: string } = await invoke("generate_bedrock_response", {
                req: {
                    access_key: this.accessKey,
                    secret_key: this.secretKey,
                    region: this.region,
                    model_id: model,
                    prompt: prompt,
                }
            });

            return new Response(JSON.stringify({
                choices: [{
                    message: {
                        role: "assistant",
                        content: result.content
                    }
                }]
            }));
        } catch (error) {
            console.error("Bedrock invocation error:", error);
            const msg = (error as Error).message || String(error);
            return new Response(JSON.stringify({
                error: {
                    message: msg.includes("invoke") ? "Bedrock requires Tauri desktop app." : msg
                }
            }), { status: 400 });
        }
    }
}

export class OpenAIProvider implements AIProvider {
    name = "openai";
    private apiKey: string;
    private baseUrl: string;

    constructor(apiKey: string, baseUrl: string = "https://api.openai.com/v1") {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
    }

    async generateChat(messages: Message[], model: string, stream: boolean = false, signal?: AbortSignal): Promise<Response> {
        return fetch(`${this.baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model,
                messages,
                stream,
            }),
            signal,
        });
    }
}

export class AnthropicProvider implements AIProvider {
    name = "anthropic";
    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async generateChat(messages: Message[], model: string, stream: boolean = false, signal?: AbortSignal): Promise<Response> {
        // Prepare prompt for Claude (using messages API format)
        const systemMsg = messages.find(m => m.role === "system")?.content;
        const filteredMessages = messages.filter(m => m.role !== "system");

        return fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": this.apiKey,
                "anthropic-version": "2023-06-01",
                "dangerously-allow-browser": "true" // Required for client-side fetch, though not ideal
            },
            body: JSON.stringify({
                model,
                system: systemMsg,
                messages: filteredMessages,
                stream,
                max_tokens: 4096,
            }),
            signal,
        });
    }
}

export class GoogleProvider implements AIProvider {
    name = "google";
    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async generateChat(messages: Message[], model: string, _stream: boolean = false, signal?: AbortSignal): Promise<Response> {
        // Prepare contents for Gemini (format: [{ role: "user" | "model", parts: [{ text: "..." }] }])
        // Map "system" role to "user" instructions or system instruction if supported (v1beta supports systemInstruction)

        const systemMsg = messages.find(m => m.role === "system")?.content;
        const chatMessages = messages.filter(m => m.role !== "system");

        const contents = chatMessages.map(m => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }]
        }));

        const body: any = {
            contents,
            generationConfig: {
                maxOutputTokens: 8192,
            }
        };

        // Add system instruction if present (supported in v1beta)
        if (systemMsg) {
            body.systemInstruction = {
                parts: [{ text: systemMsg }]
            };
        }

        return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body),
            signal,
        }).then(async (res) => {
            if (!res.ok) return res;

            // Transform Gemini response to match standard format expected by app
            const data = await res.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

            return new Response(JSON.stringify({
                choices: [{
                    message: {
                        role: "assistant",
                        content: text
                    }
                }]
            }));
        });
    }
}
