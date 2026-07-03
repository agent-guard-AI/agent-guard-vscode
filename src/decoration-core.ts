import { AgentState, getStateInfo, isValidState } from './state';

export interface FileDecorationLike {
    badge?: string;
    tooltip?: string;
    colorId: string;
}

/**
 * Constrói a decoração pura (sem dependência do VS Code) para um estado de agente.
 */
export function buildFileDecoration(state: AgentState): FileDecorationLike {
    const effectiveState = isValidState(state.state) ? state.state : 'idle';
    const info = getStateInfo(effectiveState);
    const badge = effectiveState === 'idle' ? undefined : info.emoji;
    const tooltip = state.job
        ? `${info.label} - ${state.job}`
        : info.label;

    return {
        badge,
        tooltip,
        colorId: `kimiStatus.${effectiveState}`,
    };
}
