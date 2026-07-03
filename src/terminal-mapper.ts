import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

export interface TerminalLike {
    readonly creationOptions: unknown;
    readonly processId: PromiseLike<number | undefined>;
}

export interface TerminalWindowLike<T extends TerminalLike> {
    terminals: readonly T[];
    activeTerminal: T | undefined;
}

function resolveProcCwd(pid: number): string | undefined {
    try {
        const cwd = fs.readlinkSync(`/proc/${pid}/cwd`);
        return cwd;
    } catch {
        return undefined;
    }
}

function resolveLsofCwd(pid: number): string | undefined {
    try {
        const output = execSync(
            `lsof -a -p ${pid} -d cwd -Fn 2>/dev/null | sed -n 's/^n//p'`,
            { encoding: 'utf8', timeout: 1000 }
        );
        return output.trim() || undefined;
    } catch {
        return undefined;
    }
}

export function resolveCwdFromPid(pid: number, platform: string): string | undefined {
    if (platform === 'linux') {
        return resolveProcCwd(pid);
    }
    if (platform === 'darwin') {
        return resolveLsofCwd(pid);
    }
    return undefined;
}

export function getCreationOptionsCwd(
    terminal: TerminalLike
): string | undefined {
    const options = terminal.creationOptions;
    if (!options || typeof options !== 'object') {
        return undefined;
    }
    const cwd = (options as Record<string, unknown>).cwd;
    if (typeof cwd === 'string') {
        return path.resolve(cwd);
    }
    if (cwd && typeof cwd === 'object' && 'fsPath' in cwd) {
        const fsPath = (cwd as { fsPath: string }).fsPath;
        return path.resolve(fsPath);
    }
    return undefined;
}

export async function getTerminalCwd(
    terminal: TerminalLike,
    platform: string = process.platform
): Promise<string | undefined> {
    const fromOptions = getCreationOptionsCwd(terminal);

    let fromProcess: string | undefined;
    try {
        const pid = await terminal.processId;
        if (pid) {
            fromProcess = resolveCwdFromPid(pid, platform);
        }
    } catch {
        // Ignore errors reading process cwd.
    }

    return fromProcess || fromOptions;
}

export async function findTerminalForWorktree<T extends TerminalLike>(
    worktree: string,
    platform: string = process.platform,
    window: TerminalWindowLike<T> = { terminals: [], activeTerminal: undefined }
): Promise<T | undefined> {
    if (!worktree) {
        return window.activeTerminal;
    }

    const target = path.resolve(worktree);

    for (const terminal of window.terminals) {
        const cwd = await getTerminalCwd(terminal, platform);
        if (cwd && path.resolve(cwd) === target) {
            return terminal;
        }
    }

    return undefined;
}
