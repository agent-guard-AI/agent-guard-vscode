import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { AgentState, readAgentState } from './state';

export const STATES_DIR = path.join(os.homedir(), '.kimi-code', 'agent-states');

export interface WorktreeStateMap {
    [worktree: string]: AgentState;
}

/**
 * Lê todos os arquivos de estado por worktree do diretório agent-states.
 * Ignora arquivos inválidos ou corrompidos.
 */
export function readAllWorktreeStates(statesDir: string = STATES_DIR): WorktreeStateMap {
    const result: WorktreeStateMap = {};

    if (!fs.existsSync(statesDir)) {
        return result;
    }

    const entries = fs.readdirSync(statesDir);
    for (const entry of entries) {
        if (!entry.endsWith('.json')) {
            continue;
        }

        const fullPath = path.join(statesDir, entry);
        const state = readAgentState(fullPath);
        if (state.worktree) {
            result[state.worktree] = state;
        }
    }

    return result;
}

/**
 * Determina se um caminho de recurso (arquivo ou diretório) pertence a um
 * worktree monitorado. Retorna o worktree mais específico (mais longo) que
 * contenha o caminho, pois worktrees podem estar aninhados logicamente.
 */
export function findWorktreeForPath(
    resourcePath: string,
    states: WorktreeStateMap
): string | undefined {
    const normalized = path.resolve(resourcePath);
    let bestMatch: string | undefined;

    for (const worktree of Object.keys(states)) {
        const normalizedWorktree = path.resolve(worktree);
        const withSep = normalizedWorktree.endsWith(path.sep)
            ? normalizedWorktree
            : normalizedWorktree + path.sep;

        if (
            normalized === normalizedWorktree ||
            normalized.startsWith(withSep)
        ) {
            if (!bestMatch || normalizedWorktree.length > bestMatch.length) {
                bestMatch = normalizedWorktree;
            }
        }
    }

    return bestMatch;
}
