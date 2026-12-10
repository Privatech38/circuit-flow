import {createContext} from 'react';
import type {ColorMode} from './theme.ts';

export type ColorModePreference = 'auto' | 'light' | 'dark';

export interface ColorModeContextValue {
    /** What the user picked (Auto follows the OS setting). */
    preference: ColorModePreference;
    /** The mode actually in effect. */
    mode: ColorMode;
    setPreference: (preference: ColorModePreference) => void;
}

export const ColorModeContext = createContext<ColorModeContextValue | null>(null);
