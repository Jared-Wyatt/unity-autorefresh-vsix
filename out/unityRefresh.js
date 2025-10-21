"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnityRefresh = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
class UnityRefresh {
    /**
     * Try multiple built-in Unity refresh methods in order of preference
     */
    async triggerRefresh(workspacePath) {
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
    async touchCsprojFiles(workspacePath) {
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
                }
                catch (error) {
                    console.log(`Failed to touch ${file}:`, error);
                }
            }
            return true;
        }
        catch (error) {
            console.log('Failed to touch .csproj files:', error);
            return false;
        }
    }
    /**
     * Method 2: Execute Unity command line to refresh assets
     */
    async executeUnityCommand(workspacePath) {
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
                    }
                    catch (e) {
                        continue;
                    }
                }
                if (!unityPath) {
                    resolve(false);
                    return;
                }
                // Execute Unity with refresh command
                const child = (0, child_process_1.spawn)(unityPath, [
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
            }
            catch (error) {
                console.log('Failed to execute Unity command:', error);
                resolve(false);
            }
        });
    }
    /**
     * Method 3: Touch Assembly-CSharp.csproj specifically
     */
    async touchAssemblyCsproj(workspacePath) {
        try {
            const assemblyCsprojPath = path.join(workspacePath, 'Assembly-CSharp.csproj');
            if (!fs.existsSync(assemblyCsprojPath)) {
                return false;
            }
            const now = new Date();
            fs.utimesSync(assemblyCsprojPath, now, now);
            return true;
        }
        catch (error) {
            console.log('Failed to touch Assembly-CSharp.csproj:', error);
            return false;
        }
    }
    /**
     * Check if Unity Editor is currently running
     */
    isUnityRunning() {
        return new Promise((resolve) => {
            try {
                const child = (0, child_process_1.spawn)('pgrep', ['-f', '[Uu]nity'], {
                    stdio: 'ignore'
                });
                child.on('close', (code) => {
                    resolve(code === 0); // pgrep returns 0 if process found
                });
                child.on('error', () => {
                    resolve(false);
                });
            }
            catch (error) {
                resolve(false);
            }
        });
    }
}
exports.UnityRefresh = UnityRefresh;
//# sourceMappingURL=unityRefresh.js.map