import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { readAgentState } from './state';
import { getTerminalTitle, setTerminalTitle } from './terminal';
import { cleanupLegacyColorCustomizations } from './migration';
import { findTerminalForWorktree } from './terminal-mapper';
import { KimiStatusDecorationProvider } from './decoration';
import { readAllWorktreeStates, STATES_DIR } from './state-store';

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

function refreshDecorations(provider: KimiStatusDecorationProvider): void {
    provider.setStates(readAllWorktreeStates(STATES_DIR));
}

export function activate(context: vscode.ExtensionContext): void {
    cleanupLegacyColorCustomizations();

    const decorationProvider = new KimiStatusDecorationProvider();
    context.subscriptions.push(
        vscode.window.registerFileDecorationProvider(decorationProvider)
    );

    // Monitora mudanças no estado global (terminal title).
    const globalWatcher = fs.watch(STATE_FILE, () => {
        void applyTerminalTitle();
    });
    context.subscriptions.push({
        dispose: () => globalWatcher.close(),
    });

    // Monitora criação/alteração/remoção de estados por worktree (decorações).
    let statesWatcher: fs.FSWatcher | undefined;
    if (fs.existsSync(STATES_DIR)) {
        statesWatcher = fs.watch(STATES_DIR, { recursive: false }, () => {
            refreshDecorations(decorationProvider);
        });
        context.subscriptions.push({
            dispose: () => statesWatcher?.close(),
        });
    }

    void applyTerminalTitle();
    refreshDecorations(decorationProvider);
}

export function deactivate(): void {
    // Subscriptions são descartadas automaticamente pelo VS Code.
}
