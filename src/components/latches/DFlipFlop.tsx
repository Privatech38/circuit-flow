import {handleList} from "@/components/handles.ts";
import {
    Handle, type Node,
    Position
} from '@xyflow/react';
import DFlipFlopSVG from '@assets/components/latches/DFlipFlop.svg?react'
import type {CircuitComponent} from "@/components/Component.ts";
import {setHandleOutputUpdate} from "@/simulation/WireManager.ts";
import {getHandleState} from "@/simulation/ReactFlowUtils.ts";

export const DFlipFlop: CircuitComponent = {
    handles: () => handleList(["D", "Clk", "S", "R"], ["Q", "Q_not"]),

    initialize: (node: Node) => {
        setHandleOutputUpdate(node, "Q_not", true);
    },

    evaluate: (node: Node, inputSnapshot: Set<string>, targetHandle: string | null | undefined) => {
        const isSOn = inputSnapshot.has("S");
        const isROn = inputSnapshot.has("R");

        let Q = getHandleState(node, { id: "Q" });
        let Q_not = getHandleState(node, { id: "Q_not" });

        if (!isSOn && !isROn) {
            // D flip-flop behavior
            if (!targetHandle || targetHandle !== "Clk")
                return;
            const clock = inputSnapshot.has("Clk");
            if (clock) {
                const D = inputSnapshot.has("D");
                Q = D;
                Q_not = !D;
            } else {
                return;
            }
        } else if (isSOn && !isROn) {
            Q = true;
            Q_not = false;
        } else if (!isSOn && isROn) {
            Q = false;
            Q_not = true;
        } else if (isSOn && isROn) {
            Q = true;
            Q_not = true;
        }

        setHandleOutputUpdate(node, "Q", Q);
        setHandleOutputUpdate(node, "Q_not", Q_not);
    },

    component: () => (
        <div style={{position: 'relative', lineHeight: 0}}>
            <DFlipFlopSVG className="component-shape" height={60} />

            {/* Input handles */}
            <Handle type="target" position={Position.Left} id="D" style={{top: '30%'}}/>
            <Handle type="target" position={Position.Left} id="Clk" style={{top: '70%'}}/>
            <Handle type={"target"} position={Position.Top} id="S"/>
            <Handle type={"target"} position={Position.Bottom} id="R"/>

            {/* Output handle */}
            <Handle type="source" position={Position.Right} id="Q" style={{top: '30%'}}/>
            <Handle type="source" position={Position.Right} id="Q_not" style={{top: '70%'}}/>
        </div>
    )
}