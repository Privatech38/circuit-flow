import {useRef, useState, useSyncExternalStore} from "react";
import {useReactFlow} from "@xyflow/react";
import {Alert, Box, Divider, ListItemText, Menu, MenuItem, Snackbar, IconButton, Toolbar as MuiToolbar, Tooltip, Typography} from '@mui/material';
import {
    PauseRounded,
    PlayArrowRounded,
    StopRounded,
    FileDownload, FolderRounded, SchoolRounded,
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
import {toProject, type Project} from "@/persistence/project.ts";
import {addRecent, clearRecents, readRecent, useRecents} from "@/persistence/recents.ts";
import {examples} from "@/examples/examples.ts";

const buttonSize = {width: 32, height: 32};
const iconSize = {fontSize: 28};

export default function Toolbar() {

    const {toObject} = useReactFlow();
    const fileInput = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);

    const recents = useRecents();
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [examplesAnchor, setExamplesAnchor] = useState<HTMLElement | null>(null);

    // Loading an example replaces the circuit, so a non-empty one is kept in the recents first.
    const openExample = async (project: Project) => {
        const current = toProject(toObject());
        if (current.nodes.length > 0 || current.edges.length > 0) addRecent(current);
        await openProject(() => structuredClone(project));
    };

    const openProject = async (read: () => Promise<Project> | Project) => {
        try {
            const project = await read();
            await requestLoadProject(project);
            addRecent(project);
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
                <IconButton aria-label="Open project" aria-haspopup="menu" onClick={(e) => setMenuAnchor(e.currentTarget)}
                            sx={buttonSize}>
                    <FolderRounded sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <Tooltip title="Save project">
                <IconButton aria-label="Save project" onClick={() => {
                                const project = toProject(toObject());
                                downloadProject(project);
                                addRecent(project);
                            }}
                            sx={buttonSize}>
                    <FileDownload sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <input ref={fileInput} type="file" accept=".json,application/json" hidden
                   onChange={(e) => {
                       const file = e.target.files?.[0];
                       if (file) void openProject(() => readProjectFile(file));
                       e.target.value = ''; // so picking the same file again still fires
                   }}/>
            <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={() => setMenuAnchor(null)}>
                <MenuItem onClick={() => {
                    setMenuAnchor(null);
                    fileInput.current?.click();
                }}>Open file…</MenuItem>
                {recents.length > 0 && <Divider/>}
                {recents.map((recent) => (
                    <MenuItem key={recent.name} onClick={() => {
                        setMenuAnchor(null);
                        void openProject(() => readRecent(recent));
                    }}>
                        <ListItemText secondary={new Date(recent.savedAt).toLocaleString()}>
                            {recent.name}
                        </ListItemText>
                    </MenuItem>
                ))}
                {recents.length > 0 && <Divider/>}
                {recents.length > 0 && <MenuItem onClick={() => {
                    setMenuAnchor(null);
                    clearRecents();
                }}>Clear recent</MenuItem>}
            </Menu>
            <Tooltip title="Examples">
                <IconButton aria-label="Examples" aria-haspopup="menu"
                            onClick={(e) => setExamplesAnchor(e.currentTarget)} sx={buttonSize}>
                    <SchoolRounded sx={iconSize}/>
                </IconButton>
            </Tooltip>
            <Menu anchorEl={examplesAnchor} open={examplesAnchor !== null} onClose={() => setExamplesAnchor(null)}>
                {examples.map((example) => (
                    <MenuItem key={example.id} onClick={() => {
                        setExamplesAnchor(null);
                        void openExample(example.project);
                    }}>
                        <ListItemText secondary={example.description}
                                      slotProps={{secondary: {sx: {whiteSpace: 'normal', maxWidth: 320}}}}>
                            {example.name}
                        </ListItemText>
                    </MenuItem>
                ))}
            </Menu>
            <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 0.75}}/>

            <ColorModeSwitch/>
            <Snackbar open={error !== null} autoHideDuration={6000} onClose={() => setError(null)}>
                <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
            </Snackbar>
        </MuiToolbar>
    );
}
