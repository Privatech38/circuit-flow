import {type ReactNode, useCallback, useMemo, useState, useSyncExternalStore} from 'react';
import {CssBaseline, GlobalStyles, ThemeProvider} from '@mui/material';
import {ColorModeContext, type ColorModePreference} from './ColorModeContext.ts';
import {type ColorMode, createAppTheme, themeCssVariables} from './theme.ts';

const STORAGE_KEY = 'circuit-flow.color-mode';
const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

function subscribeToColorScheme(callback: () => void): () => void {
    darkSchemeQuery.addEventListener('change', callback);
    return () => darkSchemeQuery.removeEventListener('change', callback);
}

function getSystemMode(): ColorMode {
    return darkSchemeQuery.matches ? 'dark' : 'light';
}

function readStoredPreference(): ColorModePreference {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'auto' || stored === 'light' || stored === 'dark') return stored;
    } catch {
        // Storage can be unavailable (private mode, blocked site data).
    }
    return 'auto';
}

function storePreference(preference: ColorModePreference) {
    try {
        localStorage.setItem(STORAGE_KEY, preference);
    } catch {
        // Ignore: the preference simply won't persist.
    }
}

export function ColorModeProvider({children}: { children: ReactNode }) {
    const [preference, setPreferenceState] = useState<ColorModePreference>(readStoredPreference);
    const systemMode = useSyncExternalStore(subscribeToColorScheme, getSystemMode);
    const mode: ColorMode = preference === 'auto' ? systemMode : preference;

    const setPreference = useCallback((next: ColorModePreference) => {
        setPreferenceState(next);
        storePreference(next);
    }, []);

    const theme = useMemo(() => createAppTheme(mode), [mode]);
    const cssVariables = useMemo(() => themeCssVariables(mode, theme), [mode, theme]);
    const value = useMemo(() => ({preference, mode, setPreference}), [preference, mode, setPreference]);

    return (
        <ColorModeContext.Provider value={value}>
            <ThemeProvider theme={theme}>
                <CssBaseline enableColorScheme/>
                <GlobalStyles styles={{':root': cssVariables}}/>
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
}
