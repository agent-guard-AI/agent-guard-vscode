import { test } from 'node:test';
import * as assert from 'node:assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getStateInfo, readAgentState } from './state';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kimi-status-test-'));

function writeStateFile(content: string): string {
    const file = path.join(
        tmpDir,
        `state-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
    );
    fs.writeFileSync(file, content, 'utf8');
    return file;
}

test('getStateInfo returns known state', () => {
    assert.strictEqual(getStateInfo('working').label, 'Trabalhando');
    assert.strictEqual(getStateInfo('working').emoji, '🔵');
});

test('getStateInfo falls back to idle for unknown state', () => {
    const info = getStateInfo('unknown');
    assert.strictEqual(info.label, 'Parado');
    assert.strictEqual(info.emoji, '🟢');
});

test('readAgentState returns state, job, worktree and since from file', () => {
    const file = writeStateFile(
        '{"state":"working","job":"Bash","worktree":"/home/dev/project","since":1234567890}'
    );
    const result = readAgentState(file);
    assert.strictEqual(result.state, 'working');
    assert.strictEqual(result.job, 'Bash');
    assert.strictEqual(result.worktree, '/home/dev/project');
    assert.strictEqual(result.since, 1234567890);
});

test('readAgentState falls back to idle for invalid or missing file', () => {
    assert.deepStrictEqual(
        readAgentState(writeStateFile('{"state":"invalid"}')),
        { state: 'idle', job: '', worktree: '', since: 0 }
    );
    assert.deepStrictEqual(
        readAgentState(writeStateFile('not-json')),
        { state: 'idle', job: '', worktree: '', since: 0 }
    );
    assert.deepStrictEqual(
        readAgentState(path.join(tmpDir, 'missing.json')),
        { state: 'idle', job: '', worktree: '', since: 0 }
    );
});

test('cleanup', () => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
});
