/**
 * Code Parser Service
 * Extracts code blocks from AI responses and organizes them into files
 */

export interface ParsedFile {
    path: string;
    content: string;
    language: string;
}

export interface ParsedProject {
    files: ParsedFile[];
    entryPoint: string | null;
}

/**
 * Extract code blocks from markdown-style AI response
 */
export function parseCodeBlocks(response: string): ParsedFile[] {
    const files: ParsedFile[] = [];

    // Match code blocks with filepath comments
    // Patterns: ```tsx // filepath: src/App.tsx  or  ```tsx filename="src/App.tsx"
    const codeBlockRegex = /```(\w+)?\s*(?:\/\/\s*(?:filepath|filename):\s*([^\n]+)|filename=["']([^"']+)["'])?\n([\s\S]*?)```/g;

    let match;
    while ((match = codeBlockRegex.exec(response)) !== null) {
        const language = match[1] || "text";
        const filepath = (match[2] || match[3] || "").trim();
        const content = match[4].trim();

        if (content) {
            // Try to infer filepath from content if not provided
            const inferredPath = filepath || inferFilePath(content, language);

            files.push({
                path: inferredPath,
                content,
                language,
            });
        }
    }

    return files;
}

/**
 * Infer file path from content and language
 */
function inferFilePath(content: string, language: string): string {
    // Check for common patterns in the content
    const patterns = [
        // React component: export default function ComponentName
        { regex: /export\s+(?:default\s+)?(?:function|const)\s+(\w+)/, ext: "tsx", prefix: "src/components/" },
        // CSS/styles file
        { regex: /^[\s\S]*\{[\s\S]*\}/, ext: "css", prefix: "src/" },
    ];

    for (const pattern of patterns) {
        const match = content.match(pattern.regex);
        if (match && match[1]) {
            return `${pattern.prefix}${match[1]}.${pattern.ext}`;
        }
    }

    // Default based on language
    const extMap: Record<string, string> = {
        tsx: "tsx",
        typescript: "ts",
        javascript: "js",
        jsx: "jsx",
        css: "css",
        html: "html",
        json: "json",
    };

    const ext = extMap[language] || "txt";
    return `src/generated.${ext}`;
}

/**
 * Parse entire project from AI response
 */
export function parseProject(response: string): ParsedProject {
    const files = parseCodeBlocks(response);

    // Find entry point (usually App.tsx or index.tsx)
    const entryPoint = files.find(f =>
        f.path.includes("App.tsx") ||
        f.path.includes("index.tsx") ||
        f.path.includes("main.tsx")
    )?.path || null;

    return { files, entryPoint };
}

/**
 * Generate a single HTML file with embedded React for preview
 */
export function generatePreviewHtml(files: ParsedFile[]): string {
    // Find the main component
    const appFile = files.find(f => f.path.includes("App"));
    const cssFiles = files.filter(f => f.language === "css");

    const cssContent = cssFiles.map(f => f.content).join("\n");
    const appContent = appFile?.content || "";

    // Transform JSX to work in browser (simplified)
    const transformedApp = transformJsxForBrowser(appContent);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; }
    ${cssContent}
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    ${transformedApp}
    
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  </script>
</body>
</html>`;
}

/**
 * Simple JSX transformation for browser preview
 * Removes imports/exports to work with UMD React
 */
function transformJsxForBrowser(code: string): string {
    // Remove import statements
    let transformed = code.replace(/^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm, "");

    // Remove export default/named exports
    transformed = transformed.replace(/export\s+(default\s+)?/g, "");

    // Replace useState/useEffect with React.useState/React.useEffect
    transformed = transformed.replace(/\b(useState|useEffect|useRef|useMemo|useCallback)\b/g, "React.$1");

    return transformed;
}

/**
 * Generate a complete React project structure
 */
export function generateProjectStructure(files: ParsedFile[]): string {
    const structure: string[] = ["Project Files:"];

    // Group files by directory
    const dirs = new Map<string, string[]>();

    for (const file of files) {
        const parts = file.path.split("/");
        const fileName = parts.pop() || file.path;
        const dir = parts.join("/") || ".";

        if (!dirs.has(dir)) {
            dirs.set(dir, []);
        }
        dirs.get(dir)!.push(fileName);
    }

    // Build tree structure
    for (const [dir, fileList] of dirs) {
        structure.push(`📁 ${dir}/`);
        for (const file of fileList) {
            structure.push(`   📄 ${file}`);
        }
    }

    return structure.join("\n");
}
