import {Fragment, useCallback, useMemo, useState} from "react";
import {useNodesData, useOnSelectionChange, type Node, type NodeProps, type OnSelectionChangeParams} from "@xyflow/react";
import {componentRegistry, type ComponentType} from "@/components/ComponentRegistry.ts";
import {defaultConfigurators, type CircuitComponentData, type DataConfigurator} from "@/components/Component.tsx";
import {Box, Typography} from "@mui/material";

export function PropertiesPanel() {
    const [selectedNodeId, setSelectedNodeId] = useState("");

    const onSelectionChange = useCallback(({nodes}: OnSelectionChangeParams) => {
        setSelectedNodeId(nodes[0]?.id ?? "");
    }, []);

    useOnSelectionChange({onChange: onSelectionChange});

    const node = useNodesData(selectedNodeId);

    const configurators: DataConfigurator[] = useMemo(() => {
        const component = node?.type && node.type in componentRegistry
            ? componentRegistry[node.type as ComponentType]
            : undefined;
        return [...defaultConfigurators, ...(component?.dataConfigurators ?? [])];
    }, [node?.type]);

    if (!node) {
        return (
            <Box sx={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', px: 1.5}}>
                <Typography sx={{color: 'text.secondary'}}>No component selected</Typography>
            </Box>
        );
    }

    const nodeProps: NodeProps<Node<CircuitComponentData>> = {
        id: node.id,
        type: node.type ?? "",
        data: (node.data ?? {}) as CircuitComponentData,
        selected: true,
        dragging: false,
        zIndex: 0,
        selectable: true,
        deletable: true,
        draggable: true,
        isConnectable: true,
        positionAbsoluteX: 0,
        positionAbsoluteY: 0
    };

    const sections = [
        {title: "General", fields: configurators.slice(0, defaultConfigurators.length)},
        {title: "Component", fields: configurators.slice(defaultConfigurators.length)},
    ].filter(section => section.fields.length > 0);

    return (
        <Box sx={{px: 1.5, pb: 1.5, display: 'flex', flexDirection: 'column', gap: 2}}>
            {sections.map(({title, fields}) => (
                <Box component="section" key={title} aria-label={title}>
                    <Typography component="h3" variant="body2" sx={{color: 'text.secondary', m: 0, mb: 1, fontWeight: 600}}>
                        {title}
                    </Typography>
                    <Box sx={{display: 'grid', gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.4fr)', gap: 1, alignItems: 'center'}}>
                        {fields.map(({displayName, component: Configurator}) => (
                            <Fragment key={displayName}>
                                <Typography>{displayName}</Typography>
                                {/* Keyed by node so field state never carries over between components. */}
                                <Box role="group" aria-label={displayName} sx={{minWidth: 0, '& > *': {width: '100%'}}}>
                                    <Configurator key={node.id} {...nodeProps} />
                                </Box>
                            </Fragment>
                        ))}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}
