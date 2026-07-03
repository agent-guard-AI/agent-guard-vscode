export const LEGACY_COLOR_KEYS = [
    'titleBar.activeBackground',
    'titleBar.activeForeground',
    'statusBar.background',
    'statusBar.foreground',
];

export function removeLegacyColorKeys(
    customizations: Record<string, unknown>
): Record<string, unknown> {
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(customizations)) {
        if (!LEGACY_COLOR_KEYS.includes(key)) {
            cleaned[key] = value;
        }
    }
    return cleaned;
}
