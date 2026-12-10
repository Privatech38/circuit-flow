import {useContext} from 'react';
import {ColorModeContext, type ColorModeContextValue} from './ColorModeContext.ts';

export function useColorMode(): ColorModeContextValue {
    const context = useContext(ColorModeContext);
    if (!context) {
        throw new Error('useColorMode must be used inside a ColorModeProvider');
    }
    return context;
}
