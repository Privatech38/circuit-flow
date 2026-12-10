import {useSyncExternalStore} from "react";
import {Box, Divider, IconButton, Toolbar as MuiToolbar, Tooltip, Typography} from '@mui/material';
import {PauseRounded, PlayArrowRounded, StopRounded} from '@mui/icons-material';
import {ColorModeSwitch} from './ColorModeSwitch.tsx';
import {
    getSimulationState,
    pauseSimulation,
    resumeSimulation,
    startSimulation,
    stopSimulation,
    subscribeToSimulationState
} from "@/simulation/SimulationManager.ts";

const buttonSize = {width: 32, height: 32};
const iconSize = {fontSize: 28};

export default function Toolbar() {

    const simulationState = useSyncExternalStore(subscribeToSimulationState, getSimulationState);

    // One button position for run, pause and resume, so it doesn't jump (and keeps focus).
    const primary = {
        stopped: {label: 'Run simulation', color: 'success', Icon: PlayArrowRounded, onClick: startSimulation},
        running: {label: 'Pause simulation', color: 'warning', Icon: PauseRounded, onClick: pauseSimulation},
        paused: {label: 'Resume simulation', color: 'success', Icon: PlayArrowRounded, onClick: resumeSimulation},
    } as const;
    const {label, color, Icon, onClick} = primary[simulationState];

    return (
        // Sits directly on the window frame, as in IntelliJ's Islands theme.
        <MuiToolbar variant="dense" disableGutters sx={{minHeight: 40, px: 0.5, mb: 1, gap: 0.5}}>
            <Typography component="h1" variant="h2" sx={{m: 0, mr: 'auto', fontSize: '1rem'}}>
                CircuitFlow
            </Typography>

            <Tooltip title={label}>
                <IconButton aria-label={label} color={color} onClick={onClick} sx={buttonSize}>
                    <Icon sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <Tooltip title="Stop simulation">
                {/* The wrapper lets the tooltip work while the button is disabled. */}
                <Box component="span">
                    <IconButton aria-label="Stop simulation" color="error" onClick={stopSimulation} sx={buttonSize}
                                disabled={simulationState === 'stopped'}>
                        <StopRounded sx={iconSize}/>
                    </IconButton>
                </Box>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 0.75}}/>
            <ColorModeSwitch/>
        </MuiToolbar>
    );
}
