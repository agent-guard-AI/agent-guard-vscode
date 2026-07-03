import { test } from 'node:test';
import * as assert from 'node:assert';
import { getStatusEmoji, getTerminalTitle, setTerminalTitle } from './terminal';

test('getStatusEmoji uses circle icons', () => {
    assert.strictEqual(getStatusEmoji('working'), '🔵');
    assert.strictEqual(getStatusEmoji('waiting'), '🟡');
    assert.strictEqual(getStatusEmoji('error'), '🔴');
    assert.strictEqual(getStatusEmoji('idle'), '🟢');
    assert.strictEqual(getStatusEmoji('unknown'), '🟢');
});

test('getTerminalTitle formats known states', () => {
    assert.strictEqual(getTerminalTitle('working', ''), '🔵 Kimi - Trabalhando');
    assert.strictEqual(getTerminalTitle('waiting', ''), '🟡 Kimi - Esperando');
    assert.strictEqual(getTerminalTitle('error', ''), '🔴 Kimi - Erro');
});

test('getTerminalTitle appends job when present', () => {
    assert.strictEqual(
        getTerminalTitle('working', 'Bash'),
        '🔵 Kimi - Trabalhando - Bash'
    );
    assert.strictEqual(
        getTerminalTitle('working', 'Read'),
        '🔵 Kimi - Trabalhando - Read'
    );
});

test('getTerminalTitle falls back to idle for unknown state', () => {
    assert.strictEqual(getTerminalTitle('unknown', 'Edit'), '🟢 Kimi - Parado - Edit');
});

test('setTerminalTitle sends OSC 0 escape sequence without executing', () => {
    const calls: Array<{ text: string; shouldExecute?: boolean }> = [];
    const terminal = {
        sendText(text: string, shouldExecute?: boolean): void {
            calls.push({ text, shouldExecute });
        },
    };

    setTerminalTitle(terminal, '🔵 Kimi - Trabalhando');

    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].text, '\u001b]0;🔵 Kimi - Trabalhando\u0007');
    assert.strictEqual(calls[0].shouldExecute, false);
});
