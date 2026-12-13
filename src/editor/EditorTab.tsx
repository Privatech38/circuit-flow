import {useState, useCallback, useEffect, useRef} from 'react'
import {
    ReactFlow,
    applyNodeChanges,
    applyEdgeChanges,
    type NodeChange,
    type EdgeChange,
    type Connection,
    type Edge,
    type Node, Controls, ControlButton, MiniMap, Background, BackgroundVariant, type DefaultEdgeOptions, ConnectionLineType,
    useReactFlow
} from '@xyflow/react';
import {getEdgeId} from '@xyflow/system';
import '@xyflow/react/dist/style.css';
import '@/theme/reactflow.css';
import {LogicGate, logicGateTypes} from "@/components/gates";
import {Input, inputTypes} from "@/components/input";
import {Output, outputTypes} from "@/components/output";
import {multiplexerTypes} from "@/components/multiplexer";
import {getSimulationEdges, getSimulationNodes, syncSimulationEdges, syncSimulationNodes} from "@/simulation/ReactFlowUtils.ts";
import {getNodeOutputState, updateEdgeStyle} from "@/simulation/WireManager.ts";
import {componentRegistry, type ComponentType} from "@/components/ComponentRegistry.ts";
import {PoweredEdge} from "@/editor/PoweredEdge.tsx";
import {enqueueTriggeredNode} from "@/simulation/EventQueue.ts";
import {getSimulationState, stepSimulation} from "@/simulation/SimulationManager.ts";
import {latchTypes} from "@/components/latches";
import {DeleteRounded} from "@mui/icons-material";
import {useColorMode} from "@/theme/useColorMode.ts";
import {
    graphCommandBus,
    type AddNodeParams,
    type MoveNodeParams,
} from "@/simulation/GraphController.ts";
import {loadAutosave, writeAutosave} from "@/persistence/autosave.ts";
import {clearProject} from "@/persistence/clear.ts";
import {toProject, type Project} from "@/persistence/project.ts";
import {setProjectName, useProjectName} from "@/persistence/projectName.ts";
import {stopSimulation} from "@/simulation/SimulationManager.ts";

// Read once: the project remembered on this device, falling back to the demo circuit.
const savedProject = loadAutosave();
setProjectName(savedProject?.name);

const nodeTypes = {
    ...logicGateTypes,
    ...inputTypes,
    ...outputTypes,
    ...multiplexerTypes,
    ...latchTypes
}

const edgeTypes = {
    'powered-edge': PoweredEdge
}

const defaultEdgeOptions: DefaultEdgeOptions = {
    type: 'powered-edge',
}

const initialNodes: Node[] = [
    {id: 'clock1', type: Input.CLOCK, position: {x: 0, y: 0}, data: {}},
    {id: 'high1', type: Input.HIGH, position: {x: 0, y: 100}, data: {}},
    {id: 'gate1', type: LogicGate.AND, position: {x: 150, y: 50}, data: {}},
    {id: 'light1', type: Output.LIGHT, position: {x: 300, y: 50}, data: {}},
];

const initialEdges: Edge[] = [
    {id: 'clock1-gate1', source: 'clock1', sourceHandle: 'out', target: 'gate1', targetHandle: 'a', type: 'powered-edge'},
    {id: 'high1-gate1', source: 'high1', sourceHandle: 'out', target: 'gate1', targetHandle: 'b', type: 'powered-edge'},
    {id: 'gate1-light1', source: 'gate1', sourceHandle: 'out', target: 'light1', targetHandle: 'in', type: 'powered-edge'},
];

function EditorTab() {
    const {mode} = useColorMode();
    const [nodes, setNodes] = useState(savedProject?.nodes ?? initialNodes);
    const [edges, setEdges] = useState(savedProject?.edges ?? initialEdges);

    // Keep the simulation's view of the graph in sync with the latest committed render.
    // React Flow's own store only picks up controlled nodes/edges props in a useEffect,
    // which runs too late for handlers that step the simulation synchronously (see below).
    syncSimulationNodes(nodes);
    syncSimulationEdges(edges);

    const {addEdges, getNode, setNodes: setFlowNodes, deleteElements, toObject, setViewport} = useReactFlow();

    // Remember the project on this device, shortly after the last change.
    // Viewport-only changes (pan/zoom) are saved from onMoveEnd below.
    const projectName = useProjectName();
    const saveTimer = useRef<number | undefined>(undefined);
    const scheduleAutosave = useCallback(() => {
        window.clearTimeout(saveTimer.current);
        saveTimer.current = window.setTimeout(() => writeAutosave(toProject(toObject())), 500);
    }, [toObject]);
    useEffect(() => {
        scheduleAutosave();
        return () => window.clearTimeout(saveTimer.current);
    }, [nodes, edges, projectName, scheduleAutosave]);

    const onNodesChange = useCallback(
        (changes: NodeChange<Node>[]) => {
            setNodes((nodesSnapshot) => {
                const nextNodes = applyNodeChanges(changes, nodesSnapshot);
                syncSimulationNodes(nextNodes);
                return nextNodes;
            });
            if (getSimulationState() == "stopped")
                return;
            changes.filter((change) => change.type === "add").forEach((change) => {
                const node = change.item;
                if (node.type && node.type in componentRegistry) {
                    const evaluator = componentRegistry[node.type as ComponentType];
                    if (evaluator.initialize) {
                        evaluator.initialize(node);
                    }
                }
            });
            changes.filter((change) => change.type === "replace").forEach((change) => {
                const node = change.item;
                if (node.type && node.type in componentRegistry) {
                    const evaluator = componentRegistry[node.type as ComponentType];
                    if (evaluator.updateData) {
                        evaluator.updateData(node);
                    }
                }
            });
        },
        [setNodes],
    );

    const onNodesDelete = (nodes: Node[]) => {
        nodes.forEach((node) => {
            if (node.type && node.type in componentRegistry) {
                const component = componentRegistry[node.type as ComponentType];
                if (component.remove) {
                    component.remove(node);
                }
            }
        })
    };

    const onEdgesChange = useCallback(
        (changes: EdgeChange<Edge>[]) => {
            const removedEdges: Edge[] = [];
            setEdges((edgesSnapshot) => {
                for (const change of changes) {
                    if (change.type === "remove") {
                        const removedEdge = edgesSnapshot.find((edge) => edge.id === change.id);
                        if (removedEdge) {
                            removedEdges.push(removedEdge);
                        }
                    }
                }
                const nextEdges = applyEdgeChanges(changes, edgesSnapshot);
                syncSimulationEdges(nextEdges);
                return nextEdges;
            });
            for (const change of changes) {
                if (change.type === "add") {
                    const edge = change.item;
                    const nodeOutputState = getNodeOutputState({id: edge.source});
                    updateEdgeStyle(edge, edge.sourceHandle ? nodeOutputState.has(edge.sourceHandle) : nodeOutputState.size > 0)
                    const targetNode = getNode(edge.target);
                    if (targetNode) {
                        enqueueTriggeredNode(targetNode, edge.targetHandle);
                        stepSimulation();
                    }
                }
            }
            // A removed edge may have been a target node's only HIGH source, so re-evaluate it now
            // that the graph no longer includes that wire, instead of leaving its last state stuck.
            for (const edge of removedEdges) {
                const targetNode = getNode(edge.target);
                if (targetNode) {
                    enqueueTriggeredNode(targetNode, edge.targetHandle);
                    stepSimulation();
                }
            }
        },
        [setEdges, getNode],
    );

    const onConnect = (connection: Connection) => {
        const newEdge = {
            id: getEdgeId(connection),
            ...connection,
            type: 'powered-edge',
        };
        addEdges(newEdge);
    }

    // External control surface (the MCP bridge's WS client) for mutating the graph
    // from outside React. EditorTab is the only place that owns node/edge state, so
    // it's the sole subscriber; requests resolve/reject the promise the caller awaits.
    useEffect(() => {
        const onAddConnection = (connection: Connection, resolve: (edge: Edge) => void, reject: (err: Error) => void) => {
            const knownNodeIds = new Set(getSimulationNodes().map((node) => node.id));
            if (!connection.source || !knownNodeIds.has(connection.source)) {
                reject(new Error(`Unknown source node: ${connection.source}`));
                return;
            }
            if (!connection.target || !knownNodeIds.has(connection.target)) {
                reject(new Error(`Unknown target node: ${connection.target}`));
                return;
            }
            const newEdge: Edge = {
                id: getEdgeId(connection),
                ...connection,
                type: 'powered-edge',
            };
            addEdges(newEdge);
            resolve(newEdge);
        };

        const onRemoveConnection = (edgeId: string, resolve: (removed: boolean) => void, reject: (err: Error) => void) => {
            const edge = getSimulationEdges().find((e) => e.id === edgeId);
            if (!edge) {
                reject(new Error(`Unknown edge: ${edgeId}`));
                return;
            }
            deleteElements({edges: [{id: edgeId}]}).then(() => resolve(true), reject);
        };

        const onAddNode = (params: AddNodeParams, resolve: (node: Node) => void, reject: (err: Error) => void) => {
            if (!(params.type in componentRegistry)) {
                reject(new Error(`Unknown component type: ${params.type}. Valid types: ${Object.keys(componentRegistry).join(', ')}`));
                return;
            }
            const newNode: Node = {
                id: crypto.randomUUID(),
                type: params.type,
                position: params.position,
                data: params.data ?? {},
            };
            setFlowNodes((nds) => nds.concat(newNode));
            resolve(newNode);
        };

        const onMoveNode = (params: MoveNodeParams, resolve: (node: Node) => void, reject: (err: Error) => void) => {
            const existing = getSimulationNodes().find((node) => node.id === params.nodeId);
            if (!existing) {
                reject(new Error(`Unknown node: ${params.nodeId}`));
                return;
            }
            const updated: Node = {...existing, position: params.position};
            setNodes((nds) => nds.map((node) => node.id === params.nodeId ? updated : node));
            resolve(updated);
        };

        const onRemoveNode = (nodeId: string, resolve: (removed: boolean) => void, reject: (err: Error) => void) => {
            const existing = getSimulationNodes().find((node) => node.id === nodeId);
            if (!existing) {
                reject(new Error(`Unknown node: ${nodeId}`));
                return;
            }
            deleteElements({nodes: [{id: nodeId}]}).then(() => resolve(true), reject);
        };

        const onLoadProject = (project: Project, resolve: () => void) => {
            // Stop first so clocks and other running components clean up against the old graph.
            stopSimulation();
            getSimulationNodes().forEach((node) => {
                const component = node.type && node.type in componentRegistry
                    ? componentRegistry[node.type as ComponentType] : undefined;
                component?.remove?.(node);
            });
            setProjectName(project.name);
            syncSimulationNodes(project.nodes);
            syncSimulationEdges(project.edges);
            setNodes(project.nodes);
            setEdges(project.edges);
            if (project.viewport)
                void setViewport(project.viewport);
            resolve();
        };

        graphCommandBus.on('loadProject', onLoadProject);
        graphCommandBus.on('addConnection', onAddConnection);
        graphCommandBus.on('removeConnection', onRemoveConnection);
        graphCommandBus.on('addNode', onAddNode);
        graphCommandBus.on('moveNode', onMoveNode);
        graphCommandBus.on('removeNode', onRemoveNode);

        return () => {
            graphCommandBus.off('loadProject', onLoadProject);
            graphCommandBus.off('addConnection', onAddConnection);
            graphCommandBus.off('removeConnection', onRemoveConnection);
            graphCommandBus.off('addNode', onAddNode);
            graphCommandBus.off('moveNode', onMoveNode);
            graphCommandBus.off('removeNode', onRemoveNode);
        };
    }, [addEdges, deleteElements, setFlowNodes, setNodes, setViewport]);

    return (
        <div style={{width: '100%', height: '100%'}}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                onNodesChange={onNodesChange}
                onNodesDelete={onNodesDelete}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                colorMode={mode}
                fitView={!savedProject?.viewport}
                defaultViewport={savedProject?.viewport}
                onMoveEnd={scheduleAutosave}
                defaultEdgeOptions={defaultEdgeOptions}
                connectionLineType={ConnectionLineType.SmoothStep}
            >
                <Controls>
                    <ControlButton title="Clear all (kept in recent projects)" aria-label="Clear all"
                                   onClick={() => void clearProject(toObject())}>
                        <DeleteRounded color="error"/>
                    </ControlButton>
                </Controls>
                <MiniMap/>
                <Background variant={BackgroundVariant.Dots} gap={12} size={1}/>
            </ReactFlow>
        </div>
    );
}

export default EditorTab