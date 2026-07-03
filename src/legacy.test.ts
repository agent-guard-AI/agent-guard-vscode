import { test } from 'node:test';
import * as assert from 'node:assert';
import { removeLegacyColorKeys } from './legacy';

test('removeLegacyColorKeys strips only Kimi status keys', () => {
    const input: Record<string, unknown> = {
        'titleBar.activeBackground': '#22c55e',
        'titleBar.activeForeground': '#ffffff',
        'statusBar.background': '#22c55e',
        'statusBar.foreground': '#ffffff',
        'editor.background': '#000000',
    };
    const result = removeLegacyColorKeys(input);
    assert.strictEqual('titleBar.activeBackground' in result, false);
    assert.strictEqual('titleBar.activeForeground' in result, false);
    assert.strictEqual('statusBar.background' in result, false);
    assert.strictEqual('statusBar.foreground' in result, false);
    assert.strictEqual('editor.background' in result, true);
    assert.strictEqual(result['editor.background'], '#000000');
});

test('removeLegacyColorKeys returns empty object when only legacy keys', () => {
    const input: Record<string, unknown> = {
        'statusBar.background': '#22c55e',
    };
    const result = removeLegacyColorKeys(input);
    assert.deepStrictEqual(result, {});
});
