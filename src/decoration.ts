import * as vscode from 'vscode';
import { findWorktreeForPath, WorktreeStateMap } from './state-store';
import { buildFileDecoration } from './decoration-core';

export const DECORATION_PROVIDER_ID = 'kimiStatusIndicator';

export interface DecorationState {
    states: WorktreeStateMap;
}

export class KimiStatusDecorationProvider implements vscode.FileDecorationProvider {
    private _state: DecorationState = { states: {} };
    private _onDidChange = new vscode.EventEmitter<vscode.Uri | vscode.Uri[]>();
    public readonly onDidChangeFileDecorations = this._onDidChange.event;

    setStates(states: WorktreeStateMap): void {
        const previousKeys = new Set(Object.keys(this._state.states));
        this._state.states = states;
        const currentKeys = new Set(Object.keys(states));

        let changed = false;
        for (const key of previousKeys) {
            if (!currentKeys.has(key)) {
                changed = true;
                break;
            }
        }
        if (!changed) {
            for (const key of currentKeys) {
                if (!previousKeys.has(key)) {
                    changed = true;
                    break;
                }
            }
        }

        if (!changed) {
            return;
        }

        // Notifica o VS Code que todos os itens do workspace podem precisar de
        // atualização. FileDecorationProvider não permite filtrar por prefixo de
        // caminho, então emitimos undefined para forçar atualização global leve.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this._onDidChange.fire(undefined as any);
    }

    provideFileDecoration(uri: vscode.Uri): vscode.FileDecoration | undefined {
        if (uri.scheme !== 'file') {
            return undefined;
        }

        const worktree = findWorktreeForPath(uri.fsPath, this._state.states);
        if (!worktree) {
            return undefined;
        }

        const state = this._state.states[worktree];
        if (!state) {
            return undefined;
        }

        const decoration = buildFileDecoration(state);
        return {
            badge: decoration.badge,
            tooltip: decoration.tooltip,
            color: new vscode.ThemeColor(decoration.colorId),
        };
    }
}
