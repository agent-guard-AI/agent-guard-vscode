import * as fs from 'fs';

export interface StateInfo {
    color: string;
    label: string;
    emoji: string;
}

export interface AgentState {
    state: string;
    job: string;
    since: number;
    worktree: string;
}

export const STATES: Record<string, StateInfo> = {
    working: { color: '#0ea5e9', label: 'Trabalhando', emoji: '🔵' },
    idle: { color: '#22c55e', label: 'Parado', emoji: '🟢' },
    waiting: { color: '#f59e0b', label: 'Esperando', emoji: '🟡' },
    error: { color: '#ef4444', label: 'Erro', emoji: '🔴' },
};

export function getStateInfo(state: string): StateInfo {
    return STATES[state] || STATES.idle;
}

export function isValidState(state: string): boolean {
    return state in STATES;
}

export function readAgentState(stateFile: string): AgentState {
    const fallback: AgentState = { state: 'idle', job: '', since: 0, worktree: '' };
    try {
        const raw = fs.readFileSync(stateFile, 'utf8');
        const data = JSON.parse(raw) as {
            state?: unknown;
            job?: unknown;
            since?: unknown;
            worktree?: unknown;
        };
        const state =
            typeof data.state === 'string' && isValidState(data.state)
                ? data.state
                : 'idle';
        const job = typeof data.job === 'string' ? data.job : '';
        const since =
            typeof data.since === 'number' && !isNaN(data.since)
                ? data.since
                : 0;
        const worktree = typeof data.worktree === 'string' ? data.worktree : '';
        return { state, job, since, worktree };
    } catch {
        return fallback;
    }
}
