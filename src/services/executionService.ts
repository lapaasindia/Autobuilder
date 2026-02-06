import { mkdir, writeTextFile, BaseDirectory } from "@tauri-apps/plugin-fs";
import { Command, Child } from "@tauri-apps/plugin-shell";
import { revealItemInDir } from "@tauri-apps/plugin-opener";

export interface BuildLog {
    id: string;
    timestamp: Date;
    type: "info" | "stdout" | "stderr" | "error" | "success";
    message: string;
}

class ExecutionService {
    private baseDir = "generated-projects";
    private activeProject: { path: string; process: Child | null } | null = null;
    private logCallbacks: ((log: BuildLog) => void)[] = [];
    private isTauri = typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__;
    private virtualFiles = new Map<string, string>(); // VFS for browser mode

    /**
     * Subscribe to logs
     */
    onLog(callback: (log: BuildLog) => void) {
        this.logCallbacks.push(callback);
        return () => {
            this.logCallbacks = this.logCallbacks.filter(cb => cb !== callback);
        };
    }

    private emitLog(type: BuildLog["type"], message: string) {
        const log: BuildLog = {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            type,
            message,
        };
        this.logCallbacks.forEach(cb => cb(log));
    }

    /**
     * Set up the project directory structure
     */
    async setupProject(projectName: string, basePath?: string | null): Promise<string> {
        const sanitizedName = projectName.toLowerCase().replace(/[^a-z0-9]/g, "-");

        if (!this.isTauri) {
            this.emitLog("info", `[Browser Mode] Setting up virtual project: ${projectName}`);
            return `vfs://${sanitizedName}`;
        }

        try {
            let projectPath: string;
            if (basePath) {
                // If user provided a base path, it's an absolute path
                projectPath = `${basePath}/${sanitizedName}`;
                this.emitLog("info", `Setting up project at (Absolute) ${projectPath}...`);
                await mkdir(projectPath, { recursive: true });
            } else {
                // Fallback to internal relative path in AppLocalData
                projectPath = `${this.baseDir}/${sanitizedName}`;
                this.emitLog("info", `Setting up project at (Internal) ${projectPath}...`);
                await mkdir(this.baseDir, { recursive: true, baseDir: BaseDirectory.AppLocalData });
                await mkdir(projectPath, { recursive: true, baseDir: BaseDirectory.AppLocalData });
            }

            return projectPath;
        } catch (error) {
            this.emitLog("error", `Failed to setup project: ${(error as Error).message}`);
            throw error;
        }
    }

    /**
     * Write a file to the project directory
     */
    async writeFile(projectPath: string, filePath: string, content: string): Promise<void> {
        if (!this.isTauri) {
            this.emitLog("info", `[Browser Mode] Writing virtual file: ${filePath}`);
            this.virtualFiles.set(`${projectPath}/${filePath}`, content);
            return;
        }

        try {
            const fullPath = `${projectPath}/${filePath}`;
            const dirPath = fullPath.substring(0, fullPath.lastIndexOf("/"));
            const isAbsolute = projectPath.startsWith("/") || projectPath.includes(":\\");

            if (dirPath !== projectPath) {
                if (isAbsolute) {
                    await mkdir(dirPath, { recursive: true });
                } else {
                    await mkdir(dirPath, { recursive: true, baseDir: BaseDirectory.AppLocalData });
                }
            }

            if (isAbsolute) {
                await writeTextFile(fullPath, content);
            } else {
                await writeTextFile(fullPath, content, { baseDir: BaseDirectory.AppLocalData });
            }
            this.emitLog("info", `Wrote file: ${filePath}`);
        } catch (error) {
            this.emitLog("error", `Failed to write file ${filePath}: ${(error as Error).message}`);
            throw error;
        }
    }

    /**
     * Execute a command (e.g., npm install)
     */
    async executeCommand(command: string, args: string[], cwd: string): Promise<string> {
        if (!this.isTauri) {
            this.emitLog("info", `[Browser Mode] Simulating execution: ${command} ${args.join(" ")}`);
            this.emitLog("success", "Command completed successfully (Simulated)");
            return "Simulated output";
        }

        const runCmd = async (cmdName: string, cmdArgs: string[]) => {
            // In Tauri v2, Command.create is used
            const cmd = Command.create(cmdName, cmdArgs, { cwd });

            cmd.on("stdout" as any, (data) => {
                const text = typeof data === "string" ? data : new TextDecoder().decode((data as any).code || (data as any));
                this.emitLog("stdout", text.toString());
            });

            cmd.on("stderr" as any, (data) => {
                const text = typeof data === "string" ? data : new TextDecoder().decode((data as any).code || (data as any));
                this.emitLog("stderr", text.toString());
            });

            const output = await cmd.execute();

            if (output.code !== 0) {
                // Determine if this is a "command not found" issue usually associated with exit code 127
                // but Tauri sometimes reports differently. We'll rely on the caller to catch OS errors.
                throw new Error(`Command failed with code ${output.code}`);
            }
            return output.stdout;
        };

        try {
            this.emitLog("info", `Executing: ${command} ${args.join(" ")}`);

            // ALWAYS use zsh shell for npm/node commands since GUI apps don't inherit $PATH
            if (command === 'npm' || command === 'npx' || command === 'node') {
                this.emitLog("info", `Wrapping ${command} in zsh shell for PATH resolution...`);
                // Simplified: Just add common paths directly, avoid complex subshells that might fail
                const pathAdditions = '/usr/local/bin:/opt/homebrew/bin:/opt/homebrew/sbin';
                const fullCommand = `export PATH="${pathAdditions}:$PATH" && cd "${cwd}" && ${command} ${args.join(" ")}`;
                this.emitLog("info", `Shell command: ${fullCommand}`);

                try {
                    const output = await runCmd("zsh", ["-l", "-c", fullCommand]);
                    this.emitLog("success", `Command completed successfully`);
                    return output;
                } catch (shellError) {
                    const shellMsg = (shellError as any).message || String(shellError);
                    this.emitLog("error", `zsh execution failed: ${shellMsg}`);
                    throw shellError;
                }
            }

            const output = await runCmd(command, args);
            this.emitLog("success", `Command completed successfully`);
            return output;
        } catch (error) {
            const msg = (error as any).message || String(error);

            // Check for OS/File not found error (classic 'npm not found' in GUI apps)
            if (msg.includes("os error 2") || msg.includes("No such file")) {
                this.emitLog("stderr", `Standard execution failed (${msg}). Retrying with shell fallback...`);

                try {
                    // Fallback: Run inside a zsh login shell to load ~/.zshrc (NVM, PATHs usually live there on Mac)
                    // construct the full command string

                    // CRITICAL FIX: Explicitly add common binary paths to the command to ensure npm/node are found
                    // irrespective of .zshrc loading state.
                    const exportPath = 'export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin:/opt/homebrew/sbin:$HOME/.nvm/versions/node/$(ls $HOME/.nvm/versions/node/ | head -n 1)/bin';
                    const fullCommand = `${exportPath} && ${command} ${args.join(" ")}`;

                    this.emitLog("info", `Fallback Executing: zsh -c "... ${command} ..."`);

                    // Use -c with the complex command string. We drop -l to avoid potentially conflicting profile loading
                    // if we are manually setting PATH, but -l is usually safer. Let's try explicit PATH + -l.
                    const output = await runCmd("zsh", ["-l", "-c", fullCommand]);
                    this.emitLog("success", `Command completed successfully (via Hardened Fallback)`);
                    return output;
                } catch (fallbackError) {
                    const fallbackMsg = (fallbackError as any).message || String(fallbackError);
                    this.emitLog("error", `Fallback execution also failed: ${fallbackMsg}`);
                    throw fallbackError;
                }
            }

            this.emitLog("error", `Execution error: ${msg}`);
            throw error;
        }
    }

    /**
     * Install dependencies
     */
    async installDependencies(projectPath: string): Promise<string> {
        return this.executeCommand("npm", ["install"], projectPath);
    }

    /**
     * Run the project
     */
    async runProject(projectPath: string): Promise<void> {
        if (this.activeProject?.process) {
            await this.stopProject();
        }

        if (!this.isTauri) {
            this.emitLog("info", "[Browser Mode] Starting virtual preview...");
            this.emitLog("success", "[Browser Mode] Preview running (Check Preview Panel)");
            return;
        }

        try {
            this.emitLog("info", "Starting project...");
            const cmd = Command.create("npm", ["run", "dev"], { cwd: projectPath });

            // In Tauri v2, the event system might return objects or strings
            cmd.on("stdout" as any, (data) => {
                const text = typeof data === "string" ? data : new TextDecoder().decode((data as any).code || (data as any));
                this.emitLog("stdout", text.toString());
            });

            cmd.on("stderr" as any, (data) => {
                const text = typeof data === "string" ? data : new TextDecoder().decode((data as any).code || (data as any));
                this.emitLog("stderr", text.toString());
            });

            const child = await cmd.spawn();
            this.activeProject = { path: projectPath, process: child };
            this.emitLog("success", "Project is running");
        } catch (error) {
            this.emitLog("error", `Failed to run project: ${(error as Error).message}`);
            throw error;
        }
    }

    /**
     * Stop the running project
     */
    async stopProject(): Promise<void> {
        if (this.activeProject?.process) {
            this.emitLog("info", "Stopping project...");
            await this.activeProject.process.kill();
            this.activeProject = null;
            this.emitLog("info", "Project stopped");
        }
    }

    /**
     * Get active project status
     */
    isRunning(): boolean {
        return !!this.activeProject?.process;
    }

    /**
     * Open the project folder in the system file explorer
     */
    async openFolder(path: string): Promise<void> {
        try {
            this.emitLog("info", `Opening folder: ${path}`);
            await revealItemInDir(path);
        } catch (error) {
            this.emitLog("error", `Failed to open folder: ${(error as Error).message}`);
            throw error;
        }
    }
}

export const executionService = new ExecutionService();
