import {handleList} from "@/components/handles.ts";
import {
    Handle,
    Position,
    type Node,
    type NodeProps,
    useReactFlow
} from '@xyflow/react';
import {useSyncExternalStore, type ChangeEvent} from 'react';
import MuiSwitch from '@mui/material/Switch';
import ButtonSVG from '@assets/components/input/Button.svg?react';
import type {CircuitComponentData, InputCircuitComponent} from "@/components/Component.tsx";
import {setHandleOutputUpdate} from "@/simulation/WireManager.ts";
import {componentUpdatedBus} from "@/components";
import {EventQueue} from "@/simulation/EventQueue.ts";

const states = new Map<string, boolean>();

/** Sets the switch state and queues the node, so the change propagates through the wires. */
export function setSwitchState(node: Node, value: boolean) {
    states.set(node.id, value);
    EventQueue.enqueue({node: node, inputSnapshot: new Set(), targetHandle: ""});
    componentUpdatedBus.emit('stateChange');
}

function subscribeToStateChange(callback: () => void) {
    componentUpdatedBus.on('stateChange', callback);
    return () => componentUpdatedBus.off('stateChange', callback);
}

export function getSwitchState(nodeId: string): boolean {
    return states.get(nodeId) ?? false;
}

export const Switch: InputCircuitComponent = {
    handles: () => handleList([], ["out"]),


    initialize: (node: Node) => {
        Switch.evaluate(node);
    },

    evaluate: (node: Node) => {
        setHandleOutputUpdate(node, "out", states.get(node.id) ?? false);
    },

    component: (props: NodeProps<Node<CircuitComponentData>>) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const {getNode} = useReactFlow();
        // Follows the stored state, so the toggle also moves when it is set from outside the UI (MCP).
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const checked = useSyncExternalStore(subscribeToStateChange, () => getSwitchState(props.id));

        const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
            const node = getNode(props.id);
            if (!node) {
                console.error(`Node with id ${props.id} not found in React Flow instance.`);
                return;
            }
            setSwitchState(node, event.target.checked);
        };

        return (
            <div style={{
                position: 'relative', lineHeight: 0, display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <ButtonSVG className="component-shape" height={50}/>

                <MuiSwitch
                    className="nodrag"
                    size="small"
                    checked={checked}
                    onChange={handleChange}
                    sx={{transform: 'rotate(-90deg)', position: 'absolute'}}
                />

                {/* Output handle */}
                <Handle type="source" position={Position.Right} id="out"/>
            </div>
        );
    }
}
