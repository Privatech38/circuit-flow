/** A connection point on a component. "input" handles receive wires, "output" handles drive them. */
export type HandleInfo = { id: string; type: "input" | "output" };

/** A numeric node data field that changes how many handles the component has. */
export type HandleParameter = { name: string; min: number; max: number };

export const range = (length: number) => Array.from({length}, (_, i) => i);

export function handleList(inputs: string[], outputs: string[]): HandleInfo[] {
    return [
        ...inputs.map((id) => ({id, type: "input" as const})),
        ...outputs.map((id) => ({id, type: "output" as const})),
    ];
}
