import {handleList} from "@/components/handles.ts";
import {
    Handle,
    Position,
    type Node
} from '@xyflow/react';
import NodeSVG from '@assets/components/input/Low.svg?react';
import type {InputCircuitComponent} from "@/components/Component.tsx";
import {setHandleOutputUpdate} from "@/simulation/WireManager.ts";

export const Low: InputCircuitComponent = {
    handles: () => handleList([], ["out"]),

    initialize: (node: Node) => {
        Low.evaluate(node);
    },

    evaluate: (node: Node) => {
        setHandleOutputUpdate(node, "out", false);
    },

    component: () => (
        <div style={{position: 'relative', lineHeight: 0}}>
            <NodeSVG className="component-shape" height={50} />

            {/* Output handle */}
            <Handle type="source" position={Position.Right} id="out"/>
        </div>
    )
}