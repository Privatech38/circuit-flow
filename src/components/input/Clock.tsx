import {Handle, type Node, Position} from '@xyflow/react';
import ClockSVG from '@assets/components/input/Clock.svg?react';
import type {InputCircuitComponent, CircuitComponentData} from "@/components/Component.tsx";
import {getNodeOutputState, setHandleOutputUpdate} from "@/simulation/WireManager.ts";
import FrequencySelector from "@/components/configuration/FrequencySelector.tsx";
import {componentUpdatedBus} from "@/components";

export type ClockData = CircuitComponentData & {
    frequency: number;
}

type ClockState = {
    intervalID?: number;
    /** Pending delayed restart after a resume; must be cancelled like the interval. */
    resumeTimeoutID?: number;
    startTime?: number;
    pausedTime?: number;
};

/**
 * A map containing node ID - clock state pairs.
 * Keyed by node ID rather than the Node object itself, since React Flow
 * replaces a node's object reference whenever its data/position changes.
 */
const clockStates: Map<string, ClockState> = new Map();

function getClockState(id: string): ClockState {
    let state = clockStates.get(id);
    if (!state) {
        state = {};
        clockStates.set(id, state);
    }
    return state;
}

/** Cancels everything that could still tick this clock. */
function clearTimers(state: ClockState) {
    window.clearInterval(state.intervalID);
    window.clearTimeout(state.resumeTimeoutID);
    state.intervalID = undefined;
    state.resumeTimeoutID = undefined;
}

export const Clock: InputCircuitComponent = {
    initialize: (node: Node) => {
        if (!node.type && node.type !== "clock")
            return;
        const data = node.data as ClockData;
        const frequency = data.frequency || 1; // Default frequency of 1 Hz
        const interval = 1000 / frequency; // Convert frequency to interval in milliseconds
        getClockState(node.id).intervalID = window.setInterval(() => {
            Clock.evaluate(node);
        }, interval);
    },

    updateData: (node: Node) => {
        // Only restart the ticking interval if the clock is currently running
        // (not stopped or paused) - a paused clock will pick up the new
        // frequency on resume, which already re-reads node.data fresh.
        const state = clockStates.get(node.id);
        if (state?.intervalID) {
            window.clearInterval(state.intervalID);
            state.intervalID = undefined;
            Clock.initialize!(node);
        }
    },

    remove: (node: Node) => {
        const state = clockStates.get(node.id);
        if (state) {
            clearTimers(state);
        }
        clockStates.delete(node.id);
    },

    stop: (node: Node) => {
        Clock.remove!(node);
    },

    pause: (node: Node) => {
        const state = getClockState(node.id);
        state.pausedTime = Date.now() - (state.startTime || 0);
        clearTimers(state);
    },

    resume: (node: Node) => {
        if (!node.type && node.type !== "clock")
            return;
        const data = node.data as ClockData;
        const frequency = data.frequency || 1;
        const interval = 1000 / frequency;
        const state = getClockState(node.id);
        const passedTime = state.pausedTime || Number.MAX_SAFE_INTEGER;
        const startDelay = Math.max(interval - passedTime, 0);
        // Keep the elapsed part of the period, so pausing again before the restart measures correctly.
        state.startTime = Date.now() - (interval - startDelay);
        state.resumeTimeoutID = window.setTimeout(() => {
            state.resumeTimeoutID = undefined;
            Clock.evaluate(node);
            Clock.initialize!(node);
        }, startDelay);
    },

    evaluate: (node: Node) => {
        getClockState(node.id).startTime = Date.now();
        const current = getNodeOutputState(node).has("out");
        setHandleOutputUpdate(node, "out", !current);
        componentUpdatedBus.emit('stateChange');
    },

    component: () => (
        <div style={{position: 'relative', lineHeight: 0}}>
            <ClockSVG className="component-shape" height={50} />

            {/* Output handle */}
            <Handle type="source" position={Position.Right} id="out"/>
        </div>
    ),

    dataConfigurators: [
        {
            displayName: "Frequency (Hz)",
            component: FrequencySelector
        }
    ]
}
