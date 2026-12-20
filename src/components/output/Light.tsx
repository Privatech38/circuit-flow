import {handleList} from "@/components/handles.ts";
import {
    Handle,
    Position,
    type Node,
    type NodeProps
} from '@xyflow/react';
import type {CSSProperties} from 'react';
import LightSVG from '@assets/components/output/Light.svg?react';
import type {CircuitComponent, CircuitComponentData} from "@/components/Component.tsx";
import ColorSelector from "@/components/configuration/ColorSelector.tsx";
import {DEFAULT_LIGHT_COLOR} from "@/components/configuration/defaults.ts";

export type LightData = CircuitComponentData & {
    color?: string;
}

export const Light: CircuitComponent = {
    handles: () => handleList(["in"], []),

    evaluate: (node: Node, inputSnapshot: Set<string>) => {
        const isOn = inputSnapshot.has("in");
        const bulb = document.querySelector(`.react-flow__node[data-id="${node.id}"] .light-bulb`);
        bulb?.classList.toggle('signal-high', isOn);
    },

    stop: (node: Node) => {
        const bulb = document.querySelector(`.react-flow__node[data-id="${node.id}"] .light-bulb`);
        bulb?.classList.remove('signal-high');
    },

    component: (props: NodeProps<Node<LightData>>) => {
        const data = props?.data as LightData | undefined;
        const color = data?.color || DEFAULT_LIGHT_COLOR;

        return (
            <div style={{position: 'relative', lineHeight: 0, '--light-color': color} as CSSProperties}>
                <LightSVG className="light-bulb component-stroke" height={30}/>

                {/* Input handle */}
                <Handle type="target" position={Position.Left} id="in"/>
            </div>
        )
    },

    dataConfigurators: [
        {
            displayName: "Color",
            component: ColorSelector
        }
    ]
}