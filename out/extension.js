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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const unityRefresh_1 = require("./unityRefresh");
let unityRefresh = null;
function activate(context) {
    console.log('Unity Auto-Refresh extension activated');
    // Initialize Unity refresh handler
    unityRefresh = new unityRefresh_1.UnityRefresh();
    // Listen for C# file saves
    const saveDisposable = vscode.workspace.onDidSaveTextDocument((document) => {
        handleFileSave(document);
    });
    context.subscriptions.push(saveDisposable);
}
exports.activate = activate;
function deactivate() {
    unityRefresh = null;
}
exports.deactivate = deactivate;
function isUnityProject(workspacePath) {
    // Check if ProjectSettings/ProjectVersion.txt exists
    const projectSettingsPath = path.join(workspacePath, 'ProjectSettings', 'ProjectVersion.txt');
    return fs.existsSync(projectSettingsPath);
}
function isCSharpFile(document) {
    return document.fileName.endsWith('.cs');
}
async function handleFileSave(document) {
    // Check if extension is enabled
    const config = vscode.workspace.getConfiguration('unityAutoRefresh');
    if (!config.get('enabled', true)) {
        return;
    }
    // Check if it's a C# file
    if (!isCSharpFile(document)) {
        return;
    }
    // Get workspace folder
    const workspaceFolder = getWorkspaceFolder();
    if (!workspaceFolder) {
        return;
    }
    // Check if we're in a Unity project
    if (!isUnityProject(workspaceFolder)) {
        return;
    }
    console.log(`C# file saved: ${document.fileName}`);
    // Trigger Unity refresh using built-in methods
    if (unityRefresh) {
        try {
            const success = await unityRefresh.triggerRefresh(workspaceFolder);
            if (success) {
                console.log('Unity refresh triggered successfully');
                vscode.window.setStatusBarMessage('Unity Auto-Refresh: Assets refreshed', 2000);
            }
            else {
                console.log('Failed to trigger Unity refresh');
                vscode.window.showWarningMessage('Unity Auto-Refresh: Could not trigger refresh. Make sure Unity is running.');
            }
        }
        catch (error) {
            console.error('Error triggering Unity refresh:', error);
            vscode.window.showErrorMessage('Unity Auto-Refresh: Error triggering refresh');
        }
    }
}
function getWorkspaceFolder() {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        return null;
    }
    return workspaceFolders[0].uri.fsPath;
}
//# sourceMappingURL=extension.js.map