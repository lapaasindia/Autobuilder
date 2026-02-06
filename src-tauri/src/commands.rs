use aws_config::meta::region::RegionProviderChain;
use aws_sdk_bedrockruntime::config::Region;
use aws_sdk_bedrockruntime::primitives::Blob;
use aws_sdk_bedrockruntime::Client;
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
pub struct BedrockRequest {
    access_key: String,
    secret_key: String,
    region: String,
    model_id: String,
    prompt: String,
}

#[derive(Serialize)]
pub struct BedrockResponse {
    content: String,
}

#[tauri::command]
pub async fn generate_bedrock_response(req: BedrockRequest) -> Result<BedrockResponse, String> {
    let region_provider = RegionProviderChain::first_try(Region::new(req.region.clone()))
        .or_default_provider()
        .or_else("us-east-1");

    // Create AWS Credentials
    let creds = aws_sdk_bedrockruntime::config::Credentials::new(
        req.access_key,
        req.secret_key,
        None,
        None,
        "bedrock-command",
    );

    let config = aws_config::from_env()
        .region(region_provider)
        .credentials_provider(creds)
        .load()
        .await;

    let client = Client::new(&config);

    // Prepare Bedrock payload based on model ID
    let (payload, response_parser): (serde_json::Value, fn(serde_json::Value) -> String) =
        match req.model_id.as_str() {
            m if m.contains("anthropic.claude") => {
                let p = serde_json::json!({
                    "anthropic_version": "bedrock-2023-05-31",
                    "max_tokens": 4096,
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "type": "text",
                                    "text": req.prompt
                                }
                            ]
                        }
                    ]
                });
                let parser = |v: serde_json::Value| {
                    v["content"][0]["text"]
                        .as_str()
                        .unwrap_or("No content")
                        .to_string()
                };
                (p, parser)
            }
            m if m.contains("amazon.nova") => {
                let p = serde_json::json!({
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "text": req.prompt
                                }
                            ]
                        }
                    ],
                    "inferenceConfig": {
                        "maxNewTokens": 4096,
                        "temperature": 0.7,
                        "topP": 0.9
                    }
                });
                let parser = |v: serde_json::Value| {
                    v["output"]["message"]["content"][0]["text"]
                        .as_str()
                        .unwrap_or("No content")
                        .to_string()
                };
                (p, parser)
            }
            m if m.contains("meta.llama") => {
                let p = serde_json::json!({
                    "prompt": format!("User: {}\n\nAssistant:", req.prompt),
                    "max_gen_len": 2048,
                    "temperature": 0.7,
                    "top_p": 0.9
                });
                let parser = |v: serde_json::Value| {
                    v["generation"].as_str().unwrap_or("No content").to_string()
                };
                (p, parser)
            }
            m if m.contains("mistral") => {
                let p = serde_json::json!({
                    "prompt": format!("<s>[INST] {} [/INST]", req.prompt),
                    "max_tokens": 4096,
                    "temperature": 0.7
                });
                let parser = |v: serde_json::Value| {
                    v["outputs"][0]["text"]
                        .as_str()
                        .unwrap_or("No content")
                        .to_string()
                };
                (p, parser)
            }
            _ => {
                // Default Titan format
                let p = serde_json::json!({
                    "inputText": req.prompt,
                    "textGenerationConfig": {
                        "maxTokenCount": 4096,
                        "stopSequences": [],
                        "temperature": 0.7,
                        "topP": 1
                    }
                });
                let parser = |v: serde_json::Value| {
                    v["results"][0]["outputText"]
                        .as_str()
                        .unwrap_or("No content")
                        .to_string()
                };
                (p, parser)
            }
        };

    let response = client
        .invoke_model()
        .model_id(req.model_id)
        .content_type("application/json")
        .body(Blob::new(
            serde_json::to_vec(&payload).map_err(|e| e.to_string())?,
        ))
        .send()
        .await
        .map_err(|e| format!("{:#?}", e))?;

    let response_body: serde_json::Value =
        serde_json::from_slice(response.body().as_ref()).map_err(|e| e.to_string())?;

    let content = response_parser(response_body);

    Ok(BedrockResponse { content })
}
