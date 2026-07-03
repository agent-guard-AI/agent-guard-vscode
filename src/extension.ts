import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { readAgentState } from './state';
import { getTerminalTitle, setTerminalTitle } from './terminal';
import { cleanupLegacyColorCustomizations } from './migration';
import { findTerminalForWorktree } from './terminal-mapper';

const STATE_FILE = path.join(os.homedir(), '.kimi-code', 'agent-state.json');

async function applyTerminalTitle(): Promise<void> {
    const { state, job, worktree } = readAgentState(STATE_FILE);
    const terminal = await findTerminalForWorktree(worktree, process.platform, {
        terminals: vscode.window.terminals,
        activeTerminal: vscode.window.activeTerminal ?? undefined,
    });
    if (!terminal) {
        return;
    }

    setTerminalTitle(terminal, getTerminalTitle(state, job));
}

export function activate(context: vscode.ExtensionContext): void {
    cleanupLegacyColorCustomizations();

    const watcher = fs.watch(STATE_FILE, () => {
        void applyTerminalTitle();
    });

    context.subscriptions.push({
        dispose: () => watcher.close(),
    });

    void applyTerminalTitle();
}

export function deactivate(): void {
    // Subscriptions são descartadas automaticamente pelo VS Code.
}
