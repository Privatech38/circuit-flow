import type {Node, NodeProps} from "@xyflow/react";
import type {JSX} from "react/jsx-runtime";
import type {HandleInfo, HandleParameter} from "@/components/handles.ts";
import {LabelField} from "@/components/configuration/LabelField.tsx";

export interface CircuitComponent {
    /** The handles for the given node data (falls back to defaults). Keep in sync with the rendered <Handle>s. */
    handles: (data?: Record<string, unknown>) => HandleInfo[];
    /** Set when the node data changes the handle count. */
    handleParameter?: HandleParameter;
    initialize?: (node: Node) => void;
    updateData?: (node: Node) => void;
    remove?: (node: Node) => void;
    pause?: (node: Node) => void;
    resume?: (node: Node) => void;
    stop?: (node: Node) => void;
    evaluate: (node: Node, inputSnapshot: Set<string>, targetHandle?: string | null | undefined) => void;
    component: (props: NodeProps<Node<CircuitComponentData>>) => JSX.Element;
    // Configuration
    dataConfigurators?: DataConfigurator[];
}

export interface InputCircuitComponent extends CircuitComponent {
    evaluate: (node: Node, inputSnapshot?: Set<string>, targetHandle?: string | null | undefined) => void;
}

export type CircuitComponentData = {
    label: string | null | undefined;
}

export type DataConfigurator = {
    displayName: string;
    component: (props: NodeProps<Node<CircuitComponentData>>) => JSX.Element;
}

export const defaultConfigurators: DataConfigurator[] = [
    {
        displayName: "Label",
        component: LabelField,
    }
];