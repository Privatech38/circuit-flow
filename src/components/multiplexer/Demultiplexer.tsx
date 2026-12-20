import {MAX_SELECT_BITS, MIN_SELECT_BITS} from "@/components/multiplexer/limits.ts";
import {handleList, range} from "@/components/handles.ts";
import {
    Handle,
    Position,
    type Node,
    type NodeProps
} from '@xyflow/react';
import type {CircuitComponent} from "@/components/Component.ts";
import {setHandleOutputUpdate} from "@/simulation/WireManager.ts";
import {
    clampSelectBits,
    computeMuxLayout,
    getSelectedIndex,
    type MultiplexerProps,
} from "@/components/multiplexer/index.ts";

// eslint-disable-next-line react-refresh/only-export-components -- CircuitComponent bundles data (evaluate) and the component together, so this file can't be component-only
function DemultiplexerNode(props?: NodeProps) {
    const nodeData = props?.data as MultiplexerProps | undefined;

    const selectBits = clampSelectBits(nodeData?.selectBits);
    const numOutputs = 2 ** selectBits;

    const {
        width,
        height,
        heightDecrease,
        heightDecreasePercentage,
        horizontalPaddingPercentage,
        horizontalInputPercentage,
        inputPaddingPercentage,
        inputPercentage,
    } = computeMuxLayout(selectBits, numOutputs);

    return (
        <div style={{position: 'relative', width: width, height}}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{display: 'block'}}>
                <polygon
                    points={`1,${heightDecrease + 1} ${width - 1},1 ${width - 1},${height - 1} 1,${height - heightDecrease - 1}`}
                    className="component-shape"
                />
            </svg>

            {/* Input handle */}
            <Handle
                type="target"
                position={Position.Left}
                id="in"
                style={{top: `50%`}}
            />

            {/* Select input handles */}
            {Array.from({length: selectBits}, (_, i) => {
                const position = (i / (selectBits - 1)) * horizontalInputPercentage + horizontalPaddingPercentage;
                return (
                    <Handle
                        key={`s${i}`}
                        type="target"
                        position={Position.Bottom}
                        id={`s${i}`}
                        style={{
                            left: `${position}%`,
                            bottom: `${((100 - position) / 100) * heightDecreasePercentage}%`
                        }}
                    />
                );
            })}

            {/* Data output handles */}
            {Array.from({length: numOutputs}, (_, i) => (
                <Handle
                    key={`o${i}`}
                    type="source"
                    position={Position.Right}
                    id={`o${i}`}
                    style={{top: `${(i / (numOutputs - 1)) * inputPercentage + inputPaddingPercentage}%`}}
                />
            ))}
        </div>
    );
}

export const Demultiplexer: CircuitComponent = {
    handles: (data) => {
        const bits = clampSelectBits((data as Partial<MultiplexerProps> | undefined)?.selectBits);
        return handleList(["in", ...range(bits).map((i) => `s${i}`)], range(2 ** bits).map((i) => `o${i}`));
    },
    handleParameter: {name: "selectBits", min: MIN_SELECT_BITS, max: MAX_SELECT_BITS},

    evaluate: (node: Node, inputSnapshot: Set<string>) => {
        const data = node.data as MultiplexerProps;
        const selectBits = clampSelectBits(data.selectBits);
        const selectedIndex = getSelectedIndex(selectBits, inputSnapshot);

        const input = inputSnapshot.has('in');
        setHandleOutputUpdate(node, `o${selectedIndex}`, input);
    },

    component: DemultiplexerNode,
}
