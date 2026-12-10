import {useReactFlow, type Node, type NodeProps} from "@xyflow/react";
import type {CircuitComponentData} from "@/components/Component.tsx";
import {OutlinedInput} from "@mui/material";

export function LabelField(props: NodeProps<Node<CircuitComponentData>>) {
    const {updateNodeData} = useReactFlow();
    const data = props?.data as CircuitComponentData | undefined;
    return (
        <OutlinedInput id="label"
               size="small"
               fullWidth
               inputProps={{'aria-label': 'Label'}}
               value={data?.label || ""}
               onChange={(e) => {
                   updateNodeData(props.id, {label: e.target.value});
               }}/>
    );
}
