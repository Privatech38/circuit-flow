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
function MultiplexerNode(props?: NodeProps) {
    const nodeData = props?.data as MultiplexerProps | undefined;

    const selectBits = clampSelectBits(nodeData?.selectBits);
    const numInputs = 2 ** selectBits;

    const {
        width,
        height,
        heightDecrease,
        heightDecreasePercentage,
        horizontalPaddingPercentage,
        horizontalInputPercentage,
        inputPaddingPercentage,
        inputPercentage,
    } = computeMuxLayout(selectBits, numInputs);

    return (
        <div style={{position: 'relative', width: width, height}}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{display: 'block'}}>
                <polygon
                    points={`1,1 ${width - 1},${heightDecrease + 1} ${width - 1},${height - heightDecrease - 1} 1,${height - 1}`}
                    className="component-shape"
                />
            </svg>

            {/* Data input handles */}
            {Array.from({length: numInputs}, (_, i) => (
                <Handle
                    key={`d${i}`}
                    type="target"
                    position={Position.Left}
                    id={`d${i}`}
                    style={{top: `${(i / (numInputs - 1)) * inputPercentage + inputPaddingPercentage}%`}}
                />
            ))}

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
                            bottom: `${position / 100 * heightDecreasePercentage}%`
                        }}
                    />
                );
            })}

            {/* Output handle */}
            <Handle
                type="source"
                position={Position.Right}
                id="out"
                style={{top: `50%`}}
            />
        </div>
    );
}

export const Multiplexer: CircuitComponent = {
    handles: (data) => {
        const bits = clampSelectBits((data as Partial<MultiplexerProps> | undefined)?.selectBits);
        return handleList([...range(2 ** bits).map((i) => `d${i}`), ...range(bits).map((i) => `s${i}`)], ["out"]);
    },
    handleParameter: {name: "selectBits", min: MIN_SELECT_BITS, max: MAX_SELECT_BITS},

    evaluate: (node: Node, inputSnapshot: Set<string>) => {
        const data = node.data as MultiplexerProps;
        const selectBits = clampSelectBits(data.selectBits);
        const selectedIndex = getSelectedIndex(selectBits, inputSnapshot);

        const output = inputSnapshot.has(`d${selectedIndex}`);
        setHandleOutputUpdate(node, "out", output);
    },

    component: MultiplexerNode,
}
