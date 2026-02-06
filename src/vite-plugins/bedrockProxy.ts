import type { Plugin, ViteDevServer } from 'vite';
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

export function bedrockProxy(): Plugin {
    return {
        name: 'vite-plugin-bedrock-proxy',
        configureServer(server: ViteDevServer) {
            server.middlewares.use('/api/bedrock', async (req: any, res: any, next: any) => {
                if (req.method !== 'POST') {
                    return next();
                }

                let body = '';
                req.on('data', (chunk: any) => {
                    body += chunk.toString();
                });

                req.on('end', async () => {
                    try {
                        const { accessKey, secretKey, region, modelId, prompt } = JSON.parse(body);

                        if (!accessKey || !secretKey || !region || !modelId || !prompt) {
                            res.statusCode = 400;
                            res.end(JSON.stringify({ error: 'Missing required parameters' }));
                            return;
                        }

                        const client = new BedrockRuntimeClient({
                            region,
                            credentials: {
                                accessKeyId: accessKey,
                                secretAccessKey: secretKey,
                            },
                        });

                        // Construct payload based on model
                        let payload: any;
                        let responseParser: (data: any) => string;

                        if (modelId.includes('anthropic.claude')) {
                            payload = {
                                anthropic_version: "bedrock-2023-05-31",
                                max_tokens: 4096,
                                messages: [{ role: "user", content: [{ type: "text", text: prompt }] }]
                            };
                            responseParser = (data) => data.content[0].text;
                        } else if (modelId.includes('meta.llama')) {
                            payload = {
                                prompt: `User: ${prompt}\n\nAssistant:`,
                                max_gen_len: 2048,
                                temperature: 0.7,
                                top_p: 0.9
                            };
                            responseParser = (data) => data.generation;
                        } else if (modelId.includes('amazon.nova')) {
                            payload = {
                                messages: [
                                    {
                                        role: "user",
                                        content: [{ text: prompt }]
                                    }
                                ],
                                inferenceConfig: {
                                    maxNewTokens: 4096,
                                    temperature: 0.7,
                                    topP: 0.9
                                }
                            };
                            responseParser = (data) => data.output.message.content[0].text;
                        } else if (modelId.includes('mistral')) {
                            payload = {
                                prompt: `<s>[INST] ${prompt} [/INST]`,
                                max_tokens: 4096,
                                temperature: 0.7
                            };
                            responseParser = (data) => data.outputs[0].text;
                        } else {
                            // Default Titan
                            payload = {
                                inputText: prompt,
                                textGenerationConfig: {
                                    maxTokenCount: 4096,
                                    stopSequences: [],
                                    temperature: 0.7,
                                    topP: 1
                                }
                            };
                            responseParser = (data) => data.results[0].outputText;
                        }

                        const command = new InvokeModelCommand({
                            modelId,
                            contentType: "application/json",
                            body: JSON.stringify(payload),
                        });

                        const response = await client.send(command);
                        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
                        const content = responseParser(responseBody);

                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ content }));

                    } catch (error: any) {
                        console.error('Bedrock Proxy Error:', error);
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        // send detailed error
                        res.end(JSON.stringify({ error: { message: error.message || String(error) } }));
                    }
                });
            });
        },
    };
}
