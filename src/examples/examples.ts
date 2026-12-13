import type {Edge, Node} from "@xyflow/react";
import type {Project} from "@/persistence/project.ts";

export interface Example {
    id: string;
    name: string;
    description: string;
    project: Project;
}

type NodeSpec = [id: string, type: string, x: number, y: number];
type WireSpec = [source: string, sourceHandle: string, target: string, targetHandle: string];

/** Builds a project from compact node and wire lists, in the same shape the editor saves. */
function circuit(name: string, nodeSpecs: NodeSpec[], wireSpecs: WireSpec[]): Project {
    const nodes: Node[] = nodeSpecs.map(([id, type, x, y]) => ({id, type, position: {x, y}, data: {}}));
    const edges: Edge[] = wireSpecs.map(([source, sourceHandle, target, targetHandle]) => ({
        id: `${source}-${sourceHandle}-${target}-${targetHandle}`,
        source, sourceHandle, target, targetHandle, type: 'powered-edge',
    }));
    return {name, nodes, edges};
}

export const examples: Example[] = [
    {
        id: 'and-gate',
        name: 'AND gate',
        description: 'The light turns on only when both switches are on.',
        project: circuit('AND gate', [
            ['a', 'switch', 0, 0],
            ['b', 'switch', 0, 100],
            ['gate', 'andGate', 150, 50],
            ['light', 'light', 300, 50],
        ], [
            ['a', 'out', 'gate', 'a'],
            ['b', 'out', 'gate', 'b'],
            ['gate', 'out', 'light', 'in'],
        ]),
    },
    {
        id: 'half-adder',
        name: 'Half adder',
        description: 'Adds two bits: XOR gives the sum, AND gives the carry.',
        project: circuit('Half adder', [
            ['a', 'switch', 0, 0],
            ['b', 'switch', 0, 120],
            ['xor', 'xorGate', 150, 0],
            ['and', 'andGate', 150, 120],
            ['sum', 'light', 300, 0],
            ['carry', 'light', 300, 120],
        ], [
            ['a', 'out', 'xor', 'a'],
            ['b', 'out', 'xor', 'b'],
            ['a', 'out', 'and', 'a'],
            ['b', 'out', 'and', 'b'],
            ['xor', 'out', 'sum', 'in'],
            ['and', 'out', 'carry', 'in'],
        ]),
    },
    {
        id: 'sr-latch',
        name: 'SR latch',
        description: 'Set remembers a 1 and reset clears it. Use the buttons and watch Q hold its value.',
        project: circuit('SR latch', [
            ['set', 'button', 0, 0],
            ['reset', 'button', 0, 100],
            ['latch', 'sr_latch', 150, 40],
            ['q', 'light', 320, 30],
            ['qnot', 'light', 320, 100],
        ], [
            ['set', 'out', 'latch', 'S'],
            ['reset', 'out', 'latch', 'R'],
            ['latch', 'Q', 'q', 'in'],
            ['latch', 'Q_not', 'qnot', 'in'],
        ]),
    },
    {
        id: 'd-flip-flop',
        name: 'D flip-flop',
        description: 'Copies the D switch to Q on each clock tick, and holds it in between.',
        project: circuit('D flip-flop', [
            ['d', 'switch', 0, 0],
            ['clock', 'clock', 0, 100],
            ['ff', 'd_flip_flop', 150, 40],
            ['q', 'light', 320, 30],
            ['qnot', 'light', 320, 100],
        ], [
            ['d', 'out', 'ff', 'D'],
            ['clock', 'out', 'ff', 'Clk'],
            ['ff', 'Q', 'q', 'in'],
            ['ff', 'Q_not', 'qnot', 'in'],
        ]),
    },
    {
        id: 'counter',
        name: '2-bit counter',
        description: 'Two toggling flip-flops, each halving the frequency, count from 0 to 3.',
        project: circuit('2-bit counter', [
            ['clock', 'clock', 0, 60],
            ['high1', 'high', 0, 160],
            ['high2', 'high', 0, 260],
            ['t1', 't_flip_flop', 160, 60],
            ['t2', 't_flip_flop', 340, 150],
            ['bit0', 'light', 520, 60],
            ['bit1', 'light', 520, 150],
        ], [
            ['clock', 'out', 't1', 'Clk'],
            ['high1', 'out', 't1', 'T'],
            ['high2', 'out', 't2', 'T'],
            ['t1', 'Q_not', 't2', 'Clk'],
            ['t1', 'Q', 'bit0', 'in'],
            ['t2', 'Q', 'bit1', 'in'],
        ]),
    },
];
