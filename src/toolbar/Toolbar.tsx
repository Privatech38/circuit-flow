import {useRef, useState, useSyncExternalStore} from "react";
import {useReactFlow} from "@xyflow/react";
import {Alert, Box, Divider, Snackbar, IconButton, Toolbar as MuiToolbar, Tooltip, Typography} from '@mui/material';
import {
    PauseRounded,
    PlayArrowRounded,
    StopRounded,
    FileDownload, FolderRounded,
} from '@mui/icons-material';
import {ProjectName} from './ProjectName.tsx';
import {ColorModeSwitch} from './ColorModeSwitch.tsx';
import {
    getSimulationState,
    pauseSimulation,
    resumeSimulation,
    startSimulation,
    stopSimulation,
    subscribeToSimulationState
} from "@/simulation/SimulationManager.ts";
import {requestLoadProject} from "@/simulation/GraphController.ts";
import {downloadProject, readProjectFile} from "@/persistence/files.ts";
import {toProject} from "@/persistence/project.ts";

const buttonSize = {width: 32, height: 32};
const iconSize = {fontSize: 28};

export default function Toolbar() {

    const {toObject} = useReactFlow();
    const fileInput = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);

    const openFile = async (file: File | undefined) => {
        if (!file) return;
        try {
            await requestLoadProject(await readProjectFile(file));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'The project could not be opened.');
        }
    };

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
            <Typography component="h1" variant="h2" sx={{m: 0, fontSize: '1rem'}}>
                CircuitFlow
            </Typography>
            <Box sx={{mr: 'auto', ml: 1}}><ProjectName/></Box>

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

            <Tooltip title="Open project">
                <IconButton aria-label="Open project" onClick={() => fileInput.current?.click()} sx={buttonSize}>
                    <FolderRounded sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <Tooltip title="Save project">
                <IconButton aria-label="Save project" onClick={() => downloadProject(toProject(toObject()))}
                            sx={buttonSize}>
                    <FileDownload sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <input ref={fileInput} type="file" accept=".json,application/json" hidden
                   onChange={(e) => {
                       void openFile(e.target.files?.[0]);
                       e.target.value = ''; // so picking the same file again still fires
                   }}/>
            <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 0.75}}/>

            <ColorModeSwitch/>
            <Snackbar open={error !== null} autoHideDuration={6000} onClose={() => setError(null)}>
                <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
            </Snackbar>
        </MuiToolbar>
    );
}
