import * as vscode from 'vscode';
import { removeLegacyColorKeys } from './legacy';

export function cleanupLegacyColorCustomizations(): void {
    const config = vscode.workspace.getConfiguration('workbench');
    const customizations =
        config.get<Record<string, unknown>>('colorCustomizations') || {};
    const cleaned = removeLegacyColorKeys(customizations);

    const changed =
        Object.keys(cleaned).length !== Object.keys(customizations).length;
    if (!changed) {
        return;
    }

    void config.update('colorCustomizations', cleaned, true);
}
