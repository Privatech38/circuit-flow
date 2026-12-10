import {ToggleButton, ToggleButtonGroup, Tooltip} from '@mui/material';
import {BrightnessAutoRounded, DarkModeRounded, LightModeRounded} from '@mui/icons-material';
import type {ColorModePreference} from '@/theme/ColorModeContext.ts';
import {useColorMode} from '@/theme/useColorMode.ts';

const options = [
    {value: 'auto', label: 'Auto (follow system)', Icon: BrightnessAutoRounded},
    {value: 'light', label: 'Light', Icon: LightModeRounded},
    {value: 'dark', label: 'Dark', Icon: DarkModeRounded},
] as const;

export function ColorModeSwitch() {
    const {preference, setPreference} = useColorMode();

    return (
        <ToggleButtonGroup
            exclusive
            value={preference}
            // Exclusive groups report null when the selected button is clicked again.
            onChange={(_, next: ColorModePreference | null) => next && setPreference(next)}
            aria-label="Color mode"
        >
            {options.map(({value, label, Icon}) => (
                <Tooltip key={value} title={label}>
                    <ToggleButton value={value} aria-label={label} sx={{border: 0, width: 32, height: 32}}>
                        <Icon sx={{fontSize: 20}}/>
                    </ToggleButton>
                </Tooltip>
            ))}
        </ToggleButtonGroup>
    );
}
