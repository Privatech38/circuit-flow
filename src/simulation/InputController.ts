import {getSimulationNodes} from "@/simulation/ReactFlowUtils.ts";
import {getSwitchState, setSwitchState} from "@/components/input/Switch.tsx";
import {getButtonState, setButtonState} from "@/components/input/Button.tsx";

/** Drives the user-controlled inputs (switch, button) without the UI. */

const inputTypes = {
    switch: {get: getSwitchState, set: setSwitchState},
    button: {get: getButtonState, set: setButtonState},
} as const;

export function setInput(nodeId: string, value: boolean) {
    const node = getSimulationNodes().find((n) => n.id === nodeId);
    if (!node)
        throw new Error(`Unknown node: ${nodeId}`);
    const input = inputTypes[node.type as keyof typeof inputTypes];
    if (!input)
        throw new Error(`Node ${nodeId} is a '${node.type}', not a switch or button`);
    input.set(node, value);
    return {nodeId, type: node.type, value};
}

/** Current state of every switch and button, by node id. */
export function getInputStates(): Record<string, boolean> {
    return Object.fromEntries(getSimulationNodes().flatMap((node) => {
        const input = inputTypes[node.type as keyof typeof inputTypes];
        return input ? [[node.id, input.get(node.id)]] : [];
    }));
}
