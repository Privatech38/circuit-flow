import {getSimulationEdges, getSimulationNodes} from "@/simulation/ReactFlowUtils.ts";
import {getPortHistory, getRecordedPorts, type Transition} from "@/simulation/SignalHistory.ts";
import {getSimulationTime} from "@/simulation/SimulationClock.ts";
import {getSimulationState} from "@/simulation/SimulationManager.ts";
import {getNodeName} from "@/signals/nodeName.ts";

export type SignalQueryParams = {
    nodeId?: string;
    handleId?: string;
    includeHistory?: boolean;
    fromTime?: number;
    toTime?: number;
    maxTransitions?: number;
};

type Direction = "input" | "output" | "unknown";

function levelAt(transitions: readonly Transition[], time: number): boolean {
    return transitions.findLast((transition) => transition.time <= time)?.high ?? false;
}

/*
 * Reads the live signal level of ports and (optionally) their recorded transitions,
 * for the MCP bridge. Ports are those wired up in the circuit plus any that have been HIGH;
 * an unconnected port that never went HIGH has no history and is always LOW.
 */
export function querySignals(params: SignalQueryParams = {}) {
    const {nodeId, handleId, includeHistory = true, fromTime, toTime, maxTransitions = 200} = params;
    const now = getSimulationTime();
    const nodes = new Map(getSimulationNodes().map((node) => [node.id, node]));
    if (nodeId !== undefined && !nodes.has(nodeId))
        throw new Error(`Unknown node: ${nodeId}`);

    const ports = new Map<string, {nodeId: string; handleId: string; direction: Direction; wires: string[]}>();
    const add = (node: string, handle: string, direction: Direction, wire?: string) => {
        const key = JSON.stringify([node, handle]);
        const port = ports.get(key) ?? {nodeId: node, handleId: handle, direction, wires: []};
        if (direction !== "unknown")
            port.direction = direction;
        if (wire)
            port.wires.push(wire);
        ports.set(key, port);
    };
    for (const edge of getSimulationEdges()) {
        if (edge.sourceHandle)
            add(edge.source, edge.sourceHandle, "output", edge.id);
        if (edge.targetHandle)
            add(edge.target, edge.targetHandle, "input", edge.id);
    }
    for (const {nodeId: node, handleId: handle} of getRecordedPorts())
        add(node, handle, "unknown");

    const signals = [...ports.values()]
        .filter((port) => nodes.has(port.nodeId))
        .filter((port) => nodeId === undefined || port.nodeId === nodeId)
        .filter((port) => handleId === undefined || port.handleId === handleId)
        .map((port) => {
            const transitions = getPortHistory(port.nodeId, port.handleId);
            const signal: Record<string, unknown> = {
                nodeId: port.nodeId,
                node: getNodeName(nodes.get(port.nodeId)!),
                nodeType: nodes.get(port.nodeId)!.type,
                handleId: port.handleId,
                direction: port.direction,
                level: levelAt(transitions, now) ? 1 : 0,
                wires: port.wires,
            };
            if (includeHistory) {
                const inRange = transitions.filter((t) =>
                    (fromTime === undefined || t.time >= fromTime) && (toTime === undefined || t.time <= toTime));
                const shown = inRange.slice(-maxTransitions);
                signal.initialLevel = fromTime === undefined ? 0 : (levelAt(transitions, fromTime) ? 1 : 0);
                signal.transitions = shown.map((t) => ({time: t.time, level: t.high ? 1 : 0}));
                signal.truncated = shown.length < inRange.length;
            }
            return signal;
        });

    return {
        simulationState: getSimulationState(),
        timeMs: now,
        note: "Times are simulation milliseconds. Only transitions are recorded; before the first transition a port was LOW (level 0).",
        signals,
    };
}
