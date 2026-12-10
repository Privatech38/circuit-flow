import {getSimulationNodes} from "@/simulation/ReactFlowUtils.ts";
import {inputTypes} from "@/components/input";
import type {Node} from "@xyflow/react";
import {enqueueTriggeredNode, EventQueue} from "@/simulation/EventQueue.ts";
import {componentRegistry, type ComponentType} from "@/components/ComponentRegistry.ts";
import {componentUpdatedBus} from "@/components";
import {EventEmitter} from "eventemitter3";
import type {CircuitComponent} from "@/components/Component.ts";
import {clearEdgeStyles, clearNodeOutputStates} from "@/simulation/WireManager.ts";
import {pauseRecording, recordSignals, resumeRecording, startRecording, stopRecording} from "@/simulation/SignalHistory.ts";
import {wake as wakeClocks} from "@/simulation/ClockScheduler.ts";

type SimulationState = 'running' | 'paused' | 'stopped';

let simulationState: SimulationState = 'stopped';

export const simulationStateBus = new EventEmitter();

export function getSimulationState(): SimulationState {
    return simulationState;
}

function setSimulationState(state: SimulationState) {
    simulationState = state;
    simulationStateBus.emit('change');
}

/**
 * Subscribes to simulation state changes. Intended for use with useSyncExternalStore.
 * Returns an unsubscribe function.
 */
export function subscribeToSimulationState(callback: () => void): () => void {
    simulationStateBus.on('change', callback);
    return () => simulationStateBus.off('change', callback);
}

/**
 * Returns a list of all input nodes in the current React Flow instance.
 */
function getInputNodes(): Node[] {
    return getSimulationNodes().filter(node => node.type && node.type in inputTypes);
}

componentUpdatedBus.on('stateChange', () => {
    if (getSimulationState() === 'running')
        stepSimulation();
})

export function startSimulation() {
    startRecording();
    setSimulationState('running');
    applyOnAllNodes((component, node) => {
        if (component.initialize)
            component.initialize(node);
    });

    const inputNodes = getInputNodes();
    inputNodes.forEach(node => enqueueTriggeredNode(node));

    stepSimulation();
}

export function stepSimulation() {
    drainEventQueue();
    // Recorded once everything has settled, so intermediate states don't end up in the history.
    recordSignals();
}

function drainEventQueue() {
    while (EventQueue.size > 0) {
        const {node, inputSnapshot, targetHandle} = EventQueue.dequeue()!;

        if (!node || !node.type)
            return;

        const evaluator = componentRegistry[node.type as ComponentType];
        if (evaluator.evaluate)
            evaluator.evaluate(node, inputSnapshot, targetHandle);
    }
}

export function stopSimulation() {
    stopRecording();
    applyOnAllNodes((component, node) => {
        if (component.stop)
            component.stop(node);
    });
    EventQueue.clear();
    clearNodeOutputStates();
    clearEdgeStyles();
    setSimulationState('stopped');
}

export function pauseSimulation() {
    pauseRecording();
    wakeClocks();
    setSimulationState('paused');
    applyOnAllNodes((component, node) => {
        if (component.pause)
            component.pause(node);
    });
}

export function resumeSimulation() {
    resumeRecording();
    wakeClocks();
    setSimulationState('running');
    applyOnAllNodes((component, node) => {
        if (component.resume)
            component.resume(node);
    });

    stepSimulation();
}

function applyOnAllNodes(callback: (component: CircuitComponent, node: Node) => void) {
    getSimulationNodes().forEach(node => {
        if (!node.type)
            return;
        const component = componentRegistry[node.type as ComponentType];
        callback(component, node);
    });
}