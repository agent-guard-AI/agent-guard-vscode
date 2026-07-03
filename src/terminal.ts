import { getStateInfo } from './state';

export function getStatusEmoji(state: string): string {
    switch (state) {
        case 'working':
            return '🔵';
        case 'waiting':
            return '🟡';
        case 'error':
            return '🔴';
        default:
            return '🟢';
    }
}

export function getTerminalTitle(state: string, job: string): string {
    const info = getStateInfo(state);
    const emoji = getStatusEmoji(state);
    const suffix = job ? ` - ${job}` : '';
    return `${emoji} Kimi - ${info.label}${suffix}`;
}

export interface TerminalWritable {
    sendText(text: string, shouldExecute?: boolean): void;
}

/**
 * Define o título de um terminal específico via sequência de escape OSC 0,
 * sem depender do terminal ativo da janela.
 */
export function setTerminalTitle(
    terminal: TerminalWritable,
    title: string
): void {
    terminal.sendText(`\u001b]0;${title}\u0007`, false);
}
