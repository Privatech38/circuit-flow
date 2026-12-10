import {createTheme, type Theme} from '@mui/material/styles';

export type ColorMode = 'light' | 'dark';

const fontSans = '"Inter", "Roboto", system-ui, -apple-system, "Segoe UI", sans-serif';
const fontMono = '"JetBrains Mono", ui-monospace, Consolas, monospace';

/** IntelliJ "Islands" inspired palettes: tinted window frame with lighter/darker panel islands on top. */
const palettes = {
    light: {
        primary: '#3574f0',
        background: '#e6e9f0',
        paper: '#ffffff',
        divider: '#dcdfe6',
        text: '#1e1f22',
        textSecondary: '#5f636f',
        hover: 'rgba(0, 0, 0, 0.06)',
        shadow: 'rgba(0, 0, 0, 0.12) 0 4px 12px',
        componentFill: '#ffffff',
        componentStroke: '#555555',
        grid: '#d3d6de',
        wire: '#868a93',
        signalHigh: '#12a150',
        success: '#208a3c',
        warning: '#c76e00',
        error: '#db3b4b',
    },
    dark: {
        primary: '#548af7',
        background: '#121314',
        paper: '#1e1f22',
        divider: '#34363b',
        text: '#dfe1e5',
        textSecondary: '#9da0a8',
        hover: 'rgba(255, 255, 255, 0.08)',
        shadow: 'rgba(0, 0, 0, 0.5) 0 4px 12px',
        componentFill: '#1e1f22',
        componentStroke: '#b4b8bf',
        grid: '#3a3c42',
        wire: '#71757e',
        signalHigh: '#3ddc84',
        success: '#5fad65',
        warning: '#e08855',
        error: '#db5c5c',
    },
} as const;

export function createAppTheme(mode: ColorMode): Theme {
    const p = palettes[mode];
    return createTheme({
        palette: {
            mode,
            primary: {main: p.primary},
            success: {main: p.success},
            warning: {main: p.warning},
            error: {main: p.error},
            background: {default: p.background, paper: p.paper},
            divider: p.divider,
            text: {primary: p.text, secondary: p.textSecondary},
            action: {hover: p.hover},
        },
        shape: {borderRadius: 4},
        typography: {
            fontFamily: fontSans,
            fontSize: 13,
            h1: {fontSize: '1.25rem', fontWeight: 600},
            h2: {fontSize: '1.125rem', fontWeight: 600},
            h3: {fontSize: '1rem', fontWeight: 600},
            body1: {fontSize: '0.8125rem'},
            body2: {fontSize: '0.75rem'},
            button: {textTransform: 'none', fontWeight: 500},
        },
        components: {
            MuiButtonBase: {
                defaultProps: {disableRipple: true},
                // The ripple was also MUI's keyboard focus indicator, so draw one instead.
                styleOverrides: {root: {'&.Mui-focusVisible': {outline: `2px solid ${p.primary}`, outlineOffset: -2}}},
            },
            MuiButton: {
                defaultProps: {size: 'small', disableElevation: true},
                styleOverrides: {root: {minWidth: 0}},
            },
            MuiIconButton: {defaultProps: {size: 'small'}},
            MuiTextField: {defaultProps: {size: 'small', variant: 'outlined'}},
            MuiFormControl: {defaultProps: {size: 'small'}},
            MuiSelect: {defaultProps: {size: 'small'}},
            MuiToggleButton: {defaultProps: {size: 'small'}},
            MuiToggleButtonGroup: {defaultProps: {size: 'small'}},
            MuiTooltip: {
                defaultProps: {arrow: false, enterDelay: 500},
                styleOverrides: {tooltip: {fontSize: '0.75rem'}},
            },
            MuiCssBaseline: {
                // Thin, unobtrusive scrollbars everywhere.
                styleOverrides: {'*': {scrollbarWidth: 'thin', scrollbarColor: `${p.divider} transparent`}},
            },
            MuiOutlinedInput: {styleOverrides: {input: {paddingTop: 6, paddingBottom: 6}}},
            MuiPaper: {styleOverrides: {root: {backgroundImage: 'none'}}},
        },
    });
}

/** CSS variables mirrored from the theme so plain CSS and SVG keep working. */
export function themeCssVariables(mode: ColorMode, theme: Theme): Record<string, string> {
    const p = palettes[mode];
    const accent = theme.palette.primary.main;
    return {
        '--text': p.textSecondary,
        '--text-h': p.text,
        '--bg': p.background,
        '--panel': p.paper,
        '--hover-bg': p.hover,
        '--border': p.divider,
        '--code-bg': p.paper,
        '--accent': accent,
        '--accent-bg': mode === 'dark' ? 'rgba(84, 138, 247, 0.15)' : 'rgba(53, 116, 240, 0.1)',
        '--accent-border': mode === 'dark' ? 'rgba(84, 138, 247, 0.5)' : 'rgba(53, 116, 240, 0.5)',
        '--shadow': p.shadow,
        '--component-fill': p.componentFill,
        '--component-stroke': p.componentStroke,
        '--grid': p.grid,
        '--wire': p.wire,
        '--signal-high': p.signalHigh,
        '--sans': fontSans,
        '--heading': fontSans,
        '--mono': fontMono,
    };
}
