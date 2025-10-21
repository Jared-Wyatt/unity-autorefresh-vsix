import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { UnityRefresh } from './unityRefresh';

let unityRefresh: UnityRefresh | null = null;

export function activate(context: vscode.ExtensionContext) {
    console.log('Unity Auto-Refresh extension activated');

    // Initialize Unity refresh handler
    unityRefresh = new UnityRefresh();

    // Listen for C# file saves
    const saveDisposable = vscode.workspace.onDidSaveTextDocument((document) => {
        handleFileSave(document);
    });

    context.subscriptions.push(saveDisposable);
}

export function deactivate() {
    unityRefresh = null;
}

function isUnityProject(workspacePath: string): boolean {
    // Check if ProjectSettings/ProjectVersion.txt exists
    const projectSettingsPath = path.join(
        workspacePath,
        'ProjectSettings',
        'ProjectVersion.txt'
    );

    return fs.existsSync(projectSettingsPath);
}

function isCSharpFile(document: vscode.TextDocument): boolean {
    return document.fileName.endsWith('.cs');
}

async function handleFileSave(document: vscode.TextDocument) {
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
            } else {
                console.log('Failed to trigger Unity refresh');
                vscode.window.showWarningMessage('Unity Auto-Refresh: Could not trigger refresh. Make sure Unity is running.');
            }
        } catch (error) {
            console.error('Error triggering Unity refresh:', error);
            vscode.window.showErrorMessage('Unity Auto-Refresh: Error triggering refresh');
        }
    }
}

function getWorkspaceFolder(): string | null {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        return null;
    }
    return workspaceFolders[0].uri.fsPath;
}