import { test } from 'node:test';
import * as assert from 'node:assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { readAllWorktreeStates, findWorktreeForPath } from './state-store';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kimi-state-store-test-'));

function writeState(dir: string, name: string, content: string): string {
    const file = path.join(dir, name);
    fs.writeFileSync(file, content, 'utf8');
    return file;
}

test('readAllWorktreeStates ignores invalid files and maps by worktree', () => {
    const statesDir = path.join(tmpDir, 'states-1');
    fs.mkdirSync(statesDir, { recursive: true });

    writeState(
        statesDir,
        'a.json',
        '{"state":"working","job":"Read","worktree":"/home/dev/project-a","since":1}'
    );
    writeState(
        statesDir,
        'b.json',
        '{"state":"idle","job":"","worktree":"/home/dev/project-b","since":2}'
    );
    writeState(statesDir, 'c.txt', 'ignored');
    writeState(statesDir, 'd.json', 'not-json');

    const result = readAllWorktreeStates(statesDir);
    assert.strictEqual(Object.keys(result).length, 2);
    assert.strictEqual(result['/home/dev/project-a'].state, 'working');
    assert.strictEqual(result['/home/dev/project-a'].job, 'Read');
    assert.strictEqual(result['/home/dev/project-b'].state, 'idle');
});

test('readAllWorktreeStates returns empty map when directory missing', () => {
    const result = readAllWorktreeStates(path.join(tmpDir, 'missing-dir'));
    assert.deepStrictEqual(result, {});
});

test('findWorktreeForPath matches exact worktree', () => {
    const states = {
        '/home/dev/project-a': {
            state: 'working',
            job: '',
            worktree: '/home/dev/project-a',
            since: 1,
        },
    } as const;

    const result = findWorktreeForPath('/home/dev/project-a', states as never);
    assert.strictEqual(result, '/home/dev/project-a');
});

test('findWorktreeForPath matches nested file', () => {
    const states = {
        '/home/dev/project-a': {
            state: 'working',
            job: '',
            worktree: '/home/dev/project-a',
            since: 1,
        },
        '/home/dev/project-a/sub': {
            state: 'idle',
            job: '',
            worktree: '/home/dev/project-a/sub',
            since: 2,
        },
    } as const;

    const result = findWorktreeForPath(
        '/home/dev/project-a/sub/file.txt',
        states as never
    );
    assert.strictEqual(result, '/home/dev/project-a/sub');
});

test('findWorktreeForPath returns undefined for unrelated path', () => {
    const states = {
        '/home/dev/project-a': {
            state: 'working',
            job: '',
            worktree: '/home/dev/project-a',
            since: 1,
        },
    } as const;

    const result = findWorktreeForPath('/tmp/other', states as never);
    assert.strictEqual(result, undefined);
});

test('cleanup', () => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
});
