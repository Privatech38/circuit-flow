import {Fragment, type PointerEvent, useEffect, useReducer, useRef, useState, useSyncExternalStore} from "react";
import {type ReactFlowState, useStore} from "@xyflow/react";
import {Box, IconButton, MenuItem, Select, Tooltip, Typography} from "@mui/material";
import {NorthEastRounded, PushPin, PushPinOutlined, SouthWestRounded} from "@mui/icons-material";
import {
    getHistoryVersion,
    getPortHistory,
    subscribeToHistory,
    type Transition,
} from "@/simulation/SignalHistory.ts";
import {getSimulationState, subscribeToSimulationState} from "@/simulation/SimulationManager.ts";
import {getSimulationTime} from "@/simulation/SimulationClock.ts";
import {toggleWatched, useWatchedNodes} from "@/signals/watchStore.ts";
import {Waveform, WAVEFORM_HEIGHT} from "@/signals/Waveform.tsx";
import {getNodeName} from "@/signals/nodeName.ts";
import "./signals.css";

const WINDOWS = [
    {label: '5 s', value: 5_000},
    {label: '10 s', value: 10_000},
    {label: '30 s', value: 30_000},
    {label: '1 min', value: 60_000},
    {label: 'All', value: 0},
];
const LABEL_WIDTH = 180;
// Incoming and outgoing arrows differ in shape as well as colour.
const DIRECTIONS = {
    in: {label: 'Input', color: 'primary', Icon: SouthWestRounded},
    out: {label: 'Output', color: 'warning', Icon: NorthEastRounded},
} as const;

function levelAt(transitions: readonly Transition[], time: number): boolean {
    return transitions.findLast((transition) => transition.time <= time)?.high ?? false;
}

function formatTime(ms: number): string {
    return `${(ms / 1000).toFixed(2)} s`;
}

/** Keeps a selector's array stable while its items don't change, to avoid needless renders. */
const sameItems = (a: string[], b: string[]) => a.length === b.length && a.every((item, i) => item === b[i]);

const selectSelectedIds = (state: ReactFlowState) => state.nodes.filter((node) => node.selected).map((node) => node.id);

/** Re-renders on every animation frame while the simulation is running. */
function useAnimationFrame(active: boolean) {
    const [, render] = useReducer((frame: number) => frame + 1, 0);
    useEffect(() => {
        if (!active)
            return;
        let request = requestAnimationFrame(function tick() {
            render();
            request = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(request);
    }, [active]);
}

function useWidth() {
    const [width, setWidth] = useState(0);
    const observer = useRef<ResizeObserver>(null);
    const ref = (element: HTMLElement | null) => {
        observer.current?.disconnect();
        if (!element)
            return;
        observer.current = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.current.observe(element);
    };
    return [ref, width] as const;
}

export function SignalsPanel() {
    const watchedIds = useWatchedNodes();
    // A watched node may have been deleted since.
    const watched = useStore((state) => watchedIds.filter((id) => state.nodeLookup.has(id)), sameItems);
    const selected = useStore(selectSelectedIds, sameItems);
    // Watched nodes keep their place; selected ones are listed after them.
    const nodeIds = [...watched, ...selected.filter((id) => !watched.includes(id))];

    const [windowSize, setWindowSize] = useState(10_000);
    const [cursor, setCursor] = useState<number>();
    const [traceRef, width] = useWidth();

    useSyncExternalStore(subscribeToHistory, getHistoryVersion);
    const state = useSyncExternalStore(subscribeToSimulationState, getSimulationState);
    useAnimationFrame(state === 'running');

    // The clock is read during render on purpose: the animation frame above drives it.
    const now = getSimulationTime();
    const span = windowSize || Math.max(now, 1_000);
    const from = Math.max(0, now - span);
    const to = from + span;
    const cursorTime = cursor === undefined ? undefined : Math.min(from + cursor * span, now);

    const onPointerMove = (event: PointerEvent<HTMLElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const fraction = (event.clientX - bounds.left - LABEL_WIDTH) / (bounds.width - LABEL_WIDTH);
        setCursor(fraction >= 0 && fraction <= 1 ? fraction : undefined);
    };

    return (
        <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 0.75}}>
                <Typography component="h2" variant="h3" sx={{m: 0, mr: 'auto', fontSize: '0.8125rem'}}>
                    Signals
                </Typography>
                <Typography variant="body2" sx={{color: 'text.secondary', fontVariantNumeric: 'tabular-nums'}}>
                    {cursorTime === undefined ? `t = ${formatTime(now)}` : `cursor: ${formatTime(cursorTime)}`}
                </Typography>
                <Select
                    value={windowSize}
                    onChange={(event) => setWindowSize(Number(event.target.value))}
                    aria-label="Time window"
                    sx={{fontSize: '0.75rem', minWidth: 80}}
                >
                    {WINDOWS.map(({label, value}) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
                </Select>
            </Box>

            {nodeIds.length === 0 ? (
                <Box sx={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 1.5}}>
                    <Typography sx={{color: 'text.secondary'}}>Select a component to see its signals</Typography>
                </Box>
            ) : (
                <Box sx={{flex: 1, minHeight: 0, overflow: 'auto'}}>
                    <Box
                        onPointerMove={onPointerMove}
                        onPointerLeave={() => setCursor(undefined)}
                        sx={{position: 'relative'}}
                    >
                        {nodeIds.map((id) => (
                            <NodeSignals key={id} nodeId={id} watched={watched.includes(id)}
                                         from={from} to={to} now={now} width={width} cursorTime={cursorTime}/>
                        ))}
                        {/* Measures the width of the trace column. */}
                        <Box ref={traceRef} sx={{ml: `${LABEL_WIDTH}px`, mr: 1.5}}/>
                        {cursorTime !== undefined && (
                            <div className="signal-cursor"
                                 style={{left: LABEL_WIDTH + (cursorTime - from) / span * width}}/>
                        )}
                    </Box>
                    {/* Sticks to the bottom, so the time axis stays visible while the rows scroll. */}
                    <Box sx={{position: 'sticky', bottom: 0, display: 'flex', justifyContent: 'space-between',
                        pl: `${LABEL_WIDTH}px`, pr: 1.5, py: 0.5, bgcolor: 'background.paper'}}>
                        {[from, from + span / 2, to].map((time, i) => (
                            <Typography key={i} variant="body2" sx={{color: 'text.secondary', fontVariantNumeric: 'tabular-nums'}}>
                                {formatTime(time)}
                            </Typography>
                        ))}
                    </Box>
                </Box>
            )}
        </Box>
    );
}

interface NodeSignalsProps {
    nodeId: string;
    watched: boolean;
    from: number;
    to: number;
    now: number;
    width: number;
    cursorTime: number | undefined;
}

function NodeSignals({nodeId, watched, from, to, now, width, cursorTime}: NodeSignalsProps) {
    const name = useStore((state) => {
        const node = state.nodeLookup.get(nodeId);
        return node && getNodeName(node);
    });
    // The handles React Flow measured on the node, so variable port counts are picked up too.
    const inputs = useStore((state) =>
        state.nodeLookup.get(nodeId)?.internals.handleBounds?.target?.map((handle) => handle.id ?? '') ?? [], sameItems);
    const outputs = useStore((state) =>
        state.nodeLookup.get(nodeId)?.internals.handleBounds?.source?.map((handle) => handle.id ?? '') ?? [], sameItems);

    if (name === undefined)
        return null;

    const ports = [
        ...inputs.map((handleId) => ({handleId, direction: 'in' as const})),
        ...outputs.map((handleId) => ({handleId, direction: 'out' as const})),
    ];
    const watchLabel = watched ? `Stop watching ${name}` : `Watch ${name}`;

    return (
        <Box component="section" aria-label={name}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, px: 1}}>
                <Tooltip title={watched ? 'Stop watching' : 'Watch'}>
                    <IconButton aria-label={watchLabel} aria-pressed={watched}
                                color={watched ? 'primary' : 'default'} onClick={() => toggleWatched(nodeId)}>
                        {watched ? <PushPin sx={{fontSize: 16}}/> : <PushPinOutlined sx={{fontSize: 16}}/>}
                    </IconButton>
                </Tooltip>
                <Typography component="h3" variant="body2" noWrap sx={{m: 0, fontWeight: 600}}>{name}</Typography>
            </Box>
            <Box sx={{display: 'grid', gridTemplateColumns: `${LABEL_WIDTH}px minmax(0, 1fr)`, pr: 1.5}}>
                {ports.map(({handleId, direction}) => {
                    const transitions = getPortHistory(nodeId, handleId);
                    const level = levelAt(transitions, cursorTime ?? now) ? 1 : 0;
                    const {label, color, Icon} = DIRECTIONS[direction];
                    const portName = handleId.charAt(0).toUpperCase() + handleId.slice(1);
                    return (
                        <Fragment key={`${direction}-${handleId}`}>
                            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, pl: 4.5, pr: 1.5}}>
                                <Icon color={color} titleAccess={label} sx={{fontSize: 14}}/>
                                <Typography variant="body2" noWrap sx={{mr: 'auto'}}>{portName}</Typography>
                                <Typography variant="body2" sx={{fontFamily: 'var(--mono)'}}>{level}</Typography>
                            </Box>
                            <svg className="waveform" width="100%" height={WAVEFORM_HEIGHT} role="img"
                                 aria-label={`${name} ${portName}: ${level ? 'high' : 'low'}`}>
                                {width > 0 && <Waveform transitions={transitions} from={from} to={to} now={now} width={width}/>}
                            </svg>
                        </Fragment>
                    );
                })}
            </Box>
        </Box>
    );
}
