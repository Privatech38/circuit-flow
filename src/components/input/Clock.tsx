import {handleList} from "@/components/handles.ts";
import {Handle, type Node, Position} from '@xyflow/react';
import ClockSVG from '@assets/components/input/Clock.svg?react';
import type {InputCircuitComponent, CircuitComponentData} from "@/components/Component.tsx";
import {setHandleOutputUpdate} from "@/simulation/WireManager.ts";
import FrequencySelector from "@/components/configuration/FrequencySelector.tsx";
import {getClockLevel, scheduleClock, unscheduleClock} from "@/simulation/ClockScheduler.ts";

export type ClockData = CircuitComponentData & {
    frequency: number;
}

/** Time between two edges in milliseconds. */
function getHalfPeriod(node: Node): number {
    const frequency = (node.data as ClockData).frequency || 1; // Default frequency of 1 Hz
    return 1000 / frequency;
}

export const Clock: InputCircuitComponent = {
    handles: () => handleList([], ["out"]),

    initialize: (node: Node) => {
        scheduleClock(node.id, getHalfPeriod(node), (high) => setHandleOutputUpdate(node, "out", high));
    },

    updateData: (node: Node) => {
        // Harmless if the frequency didn't change: the clock stays on the same time grid.
        Clock.initialize!(node);
    },

    remove: (node: Node) => {
        unscheduleClock(node.id);
    },

    stop: (node: Node) => {
        Clock.remove!(node);
    },

    evaluate: (node: Node) => {
        setHandleOutputUpdate(node, "out", getClockLevel(getHalfPeriod(node)));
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
