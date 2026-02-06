/**
 * Preview Server Service
 * Manages the preview iframe and injects generated code
 */

import { ParsedFile, generatePreviewHtml } from "./codeParser";

export interface PreviewState {
    isLoading: boolean;
    error: string | null;
    html: string | null;
}

/**
 * Create a blob URL for the preview HTML
 */
export function createPreviewUrl(html: string): string {
    const blob = new Blob([html], { type: "text/html" });
    return URL.createObjectURL(blob);
}

/**
 * Revoke a preview blob URL to free memory
 */
export function revokePreviewUrl(url: string): void {
    if (url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
    }
}

/**
 * Generate and return preview URL from parsed files
 */
export function generatePreviewFromFiles(files: ParsedFile[]): string {
    const html = generatePreviewHtml(files);
    return createPreviewUrl(html);
}

/**
 * Create a simple error page HTML
 */
export function createErrorHtml(error: string): string {
    return `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f0f0f;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
    }
    .error-container {
      max-width: 500px;
      text-align: center;
    }
    .error-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 24px;
      margin-bottom: 8px;
      color: #ef4444;
    }
    p {
      color: #9ca3af;
      line-height: 1.6;
    }
    pre {
      background: #1a1a1a;
      padding: 16px;
      border-radius: 8px;
      overflow-x: auto;
      text-align: left;
      font-size: 12px;
      margin-top: 16px;
    }
  </style>
</head>
<body>
  <div class="error-container">
    <div class="error-icon">⚠️</div>
    <h1>Preview Error</h1>
    <p>There was an error rendering the preview:</p>
    <pre>${escapeHtml(error)}</pre>
  </div>
</body>
</html>`;
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/**
 * Create a loading page HTML
 */
export function createLoadingHtml(): string {
    return `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #1e3a5f 0%, #2d1f4b 50%, #4a1d4a 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
    }
    .loader {
      text-align: center;
    }
    .spinner {
      width: 60px;
      height: 60px;
      border: 3px solid rgba(255,255,255,0.1);
      border-top-color: #8b5cf6;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    h2 {
      font-weight: 500;
      margin-bottom: 8px;
    }
    p {
      color: rgba(255,255,255,0.6);
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="loader">
    <div class="spinner"></div>
    <h2>Building Preview...</h2>
    <p>Compiling your app in real-time</p>
  </div>
</body>
</html>`;
}
