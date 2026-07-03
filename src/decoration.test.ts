import { test } from 'node:test';
import * as assert from 'node:assert';
import { buildFileDecoration } from './decoration-core';
import type { AgentState } from './state';

function makeState(state: string, job = ''): AgentState {
    return {
        state,
        job,
        worktree: '/home/dev/project',
        since: 1,
    };
}

test('buildFileDecoration hides badge and returns idle color for idle state', () => {
    const result = buildFileDecoration(makeState('idle'));
    assert.strictEqual(result.badge, undefined);
    assert.strictEqual(result.tooltip, 'Parado');
    assert.strictEqual(result.colorId, 'kimiStatus.idle');
});

test('buildFileDecoration returns badge, tooltip and color for working state', () => {
    const result = buildFileDecoration(makeState('working', 'Bash'));
    assert.strictEqual(result.badge, '🔵');
    assert.strictEqual(result.tooltip, 'Trabalhando - Bash');
    assert.strictEqual(result.colorId, 'kimiStatus.working');
});

test('buildFileDecoration handles waiting and error states', () => {
    const waiting = buildFileDecoration(makeState('waiting', 'AskUserQuestion'));
    assert.strictEqual(waiting.badge, '🟡');
    assert.strictEqual(waiting.tooltip, 'Esperando - AskUserQuestion');
    assert.strictEqual(waiting.colorId, 'kimiStatus.waiting');

    const error = buildFileDecoration(makeState('error'));
    assert.strictEqual(error.badge, '🔴');
    assert.strictEqual(error.tooltip, 'Erro');
    assert.strictEqual(error.colorId, 'kimiStatus.error');
});

test('buildFileDecoration falls back to idle for unknown state', () => {
    const result = buildFileDecoration(makeState('unknown', 'Edit'));
    assert.strictEqual(result.badge, undefined);
    assert.strictEqual(result.tooltip, 'Parado - Edit');
    assert.strictEqual(result.colorId, 'kimiStatus.idle');
});
