import {EventEmitter} from "eventemitter3";
import {getSimulationEdges, getSimulationNodes} from "@/simulation/ReactFlowUtils.ts";
import {getNodeOutputState, getWireState} from "@/simulation/WireManager.ts";
import {getSimulationTime, pauseTime, resumeTime, startTime} from "@/simulation/SimulationClock.ts";

/*
 * Keeps the signal history of every port. Only transitions are stored, so a port that
 * is not listed (or has no entry before a given time) was LOW.
 * Times are simulation times (see SimulationClock).
 */

export type Transition = { time: number; high: boolean };

/** Transitions older than this are dropped. */
export const HISTORY_RETENTION_MS = 5 * 60 * 1000;

const history: Map<string, Transition[]> = new Map();
const historyBus = new EventEmitter();

let version = 0;
let recording = false;

function portKey(nodeId: string, handleId: string): string {
    return JSON.stringify([nodeId, handleId]);
}

function notify() {
    version++;
    historyBus.emit('change');
}

/** Discards the previous run's history and starts a new one. */
export function startRecording() {
    history.clear();
    startTime();
    recording = true;
    notify();
}

export function pauseRecording() {
    pauseTime();
    notify();
}

export function resumeRecording() {
    resumeTime();
    notify();
}

/** Freezes the history, so it can still be inspected after the simulation has stopped. */
export function stopRecording() {
    pauseRecording();
    recording = false;
}

/**
 * Compares every port with its last recorded state and stores the differences.
 * Call once the event queue has settled.
 */
export function recordSignals() {
    if (!recording)
        return;

    const nodeIds = new Set(getSimulationNodes().map((node) => node.id));
    const highPorts = new Set<string>();

    for (const id of nodeIds) {
        for (const handleId of getNodeOutputState({id})) {
            highPorts.add(portKey(id, handleId));
        }
    }
    // An input port is HIGH if any of the wires connected to it is.
    for (const edge of getSimulationEdges()) {
        if (edge.targetHandle && nodeIds.has(edge.source) && getWireState({id: edge.source}, edge.sourceHandle)) {
            highPorts.add(portKey(edge.target, edge.targetHandle));
        }
    }

    const now = getSimulationTime();
    let changed = false;

    const append = (transitions: Transition[], high: boolean) => {
        // Never go back in time, even if a late clock edge is replayed after a manual input.
        const time = Math.max(now, transitions.at(-1)?.time ?? 0);
        // Several changes within one instant (e.g. while paused) collapse into the final one.
        if (transitions.at(-1)?.time === time)
            transitions.pop();
        if ((transitions.at(-1)?.high ?? false) !== high)
            transitions.push({time, high});
        // Keep one transition before the cut-off, as it holds the state at the cut-off.
        while (transitions.length > 1 && transitions[1].time < time - HISTORY_RETENTION_MS)
            transitions.shift();
        changed = true;
    };

    for (const [key, transitions] of history) {
        if (transitions.at(-1)?.high && !highPorts.has(key))
            append(transitions, false);
    }
    for (const key of highPorts) {
        let transitions = history.get(key);
        if (!transitions) {
            transitions = [];
            history.set(key, transitions);
        }
        if (!transitions.at(-1)?.high)
            append(transitions, true);
    }

    if (changed)
        notify();
}

export function getPortHistory(nodeId: string, handleId: string): readonly Transition[] {
    return history.get(portKey(nodeId, handleId)) ?? [];
}

/** Changes whenever the history or the simulation clock's state does. For useSyncExternalStore. */
export function getHistoryVersion(): number {
    return version;
}

export function subscribeToHistory(callback: () => void): () => void {
    historyBus.on('change', callback);
    return () => historyBus.off('change', callback);
}

/** Every port that has been HIGH at some point in the retained history. */
export function getRecordedPorts(): {nodeId: string; handleId: string}[] {
    return [...history.keys()].map((key) => {
        const [nodeId, handleId] = JSON.parse(key) as [string, string];
        return {nodeId, handleId};
    });
}
