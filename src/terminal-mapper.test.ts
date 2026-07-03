import { test } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'path';
import {
    resolveCwdFromPid,
    getCreationOptionsCwd,
    findTerminalForWorktree,
} from './terminal-mapper';

function makeTerminal(
    name: string,
    creationCwd?: string,
    processId?: number
): unknown {
    return {
        name,
        creationOptions: { cwd: creationCwd },
        processId: Promise.resolve(processId),
    };
}

test('resolveCwdFromPid returns undefined for non-linux/mac platforms', () => {
    assert.strictEqual(resolveCwdFromPid(1, 'win32'), undefined);
    assert.strictEqual(resolveCwdFromPid(1, 'freebsd'), undefined);
});

test('getCreationOptionsCwd resolves string cwd', () => {
    const terminal = makeTerminal('t1', '/tmp/project') as never;
    assert.strictEqual(
        getCreationOptionsCwd(terminal),
        path.resolve('/tmp/project')
    );
});

test('getCreationOptionsCwd returns undefined when cwd is absent', () => {
    const terminal = makeTerminal('t1') as never;
    assert.strictEqual(getCreationOptionsCwd(terminal), undefined);
});

test('findTerminalForWorktree returns undefined when no terminals match', async () => {
    const terminals = [
        makeTerminal('t1', '/tmp/other', 1234),
        makeTerminal('t2', '/tmp/another', 5678),
    ] as never[];

    const result = await findTerminalForWorktree('/tmp/project', 'win32', {
        terminals,
        activeTerminal: undefined,
    });
    assert.strictEqual(result, undefined);
});

test('findTerminalForWorktree matches terminal by creationOptions cwd', async () => {
    const expected = makeTerminal('t1', '/tmp/project', 1234) as never;
    const terminals = [
        makeTerminal('t2', '/tmp/other', 5678),
        expected,
    ] as never[];

    const result = await findTerminalForWorktree('/tmp/project', 'win32', {
        terminals,
        activeTerminal: undefined,
    });
    assert.strictEqual(result, expected);
});

test('findTerminalForWorktree falls back to activeTerminal when worktree is empty', async () => {
    const active = makeTerminal('active', '/tmp/project', 9999) as never;
    const result = await findTerminalForWorktree('', 'win32', {
        terminals: [],
        activeTerminal: active,
    });
    assert.strictEqual(result, active);
});
