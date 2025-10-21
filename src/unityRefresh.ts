import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { spawn } from 'child_process';

export class UnityRefresh {
    
    /**
     * Try multiple built-in Unity refresh methods in order of preference
     */
    async triggerRefresh(workspacePath: string): Promise<boolean> {
        // Method 1: Touch .csproj files (Unity auto-detects changes to these)
        if (await this.touchCsprojFiles(workspacePath)) {
            console.log('Unity refresh triggered via .csproj file touch');
            return true;
        }

        // Method 2: Unity command line execution 
        if (await this.executeUnityCommand(workspacePath)) {
            console.log('Unity refresh triggered via command line');
            return true;
        }

        // Method 3: Touch Assembly-CSharp.csproj specifically
        if (await this.touchAssemblyCsproj(workspacePath)) {
            console.log('Unity refresh triggered via Assembly-CSharp.csproj touch');
            return true;
        }

        console.log('All Unity refresh methods failed');
        return false;
    }

    /**
     * Method 1: Touch .csproj files to trigger Unity's automatic file watcher
     */
    private async touchCsprojFiles(workspacePath: string): Promise<boolean> {
        try {
            // Find all .csproj files in the project root
            const files = fs.readdirSync(workspacePath);
            const csprojFiles = files.filter(file => file.endsWith('.csproj'));

            if (csprojFiles.length === 0) {
                return false;
            }

            // Touch each .csproj file to update its modification time
            const now = new Date();
            for (const file of csprojFiles) {
                const filePath = path.join(workspacePath, file);
                try {
                    fs.utimesSync(filePath, now, now);
                } catch (error) {
                    console.log(`Failed to touch ${file}:`, error);
                }
            }

            return true;
        } catch (error) {
            console.log('Failed to touch .csproj files:', error);
            return false;
        }
    }

    /**
     * Method 2: Execute Unity command line to refresh assets
     */
    private async executeUnityCommand(workspacePath: string): Promise<boolean> {
        return new Promise((resolve) => {
            try {
                // Try common Unity executable paths on Linux
                const unityPaths = [
                    '/opt/Unity/Editor/Unity',
                    '/usr/bin/unity-editor',
                    'unity-editor',
                    'Unity'
                ];

                let unityPath = '';
                for (const p of unityPaths) {
                    try {
                        // Test if Unity executable exists
                        if (fs.existsSync(p)) {
                            unityPath = p;
                            break;
                        }
                    } catch (e) {
                        continue;
                    }
                }

                if (!unityPath) {
                    resolve(false);
                    return;
                }

                // Execute Unity with refresh command
                const child = spawn(unityPath, [
                    '-projectPath', workspacePath,
                    '-executeMethod', 'UnityEditor.AssetDatabase.Refresh',
                    '-quit',
                    '-batchmode',
                    '-silent-crashes'
                ], {
                    stdio: 'ignore',
                    detached: true
                });

                child.unref(); // Don't wait for Unity to close

                // Give Unity a moment to start the refresh
                setTimeout(() => resolve(true), 1000);

            } catch (error) {
                console.log('Failed to execute Unity command:', error);
                resolve(false);
            }
        });
    }

    /**
     * Method 3: Touch Assembly-CSharp.csproj specifically
     */
    private async touchAssemblyCsproj(workspacePath: string): Promise<boolean> {
        try {
            const assemblyCsprojPath = path.join(workspacePath, 'Assembly-CSharp.csproj');
            
            if (!fs.existsSync(assemblyCsprojPath)) {
                return false;
            }

            const now = new Date();
            fs.utimesSync(assemblyCsprojPath, now, now);
            return true;
            
        } catch (error) {
            console.log('Failed to touch Assembly-CSharp.csproj:', error);
            return false;
        }
    }

    /**
     * Check if Unity Editor is currently running
     */
    isUnityRunning(): Promise<boolean> {
        return new Promise((resolve) => {
            try {
                const child = spawn('pgrep', ['-f', '[Uu]nity'], {
                    stdio: 'ignore'
                });

                child.on('close', (code) => {
                    resolve(code === 0); // pgrep returns 0 if process found
                });

                child.on('error', () => {
                    resolve(false);
                });

            } catch (error) {
                resolve(false);
            }
        });
    }
}