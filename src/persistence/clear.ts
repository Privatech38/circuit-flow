import type {Edge, Node, Viewport} from "@xyflow/react";
import {requestLoadProject} from "@/simulation/GraphController.ts";
import {toProject} from "@/persistence/project.ts";
import {addRecent} from "@/persistence/recents.ts";

/**
 * Keeps the circuit in the recent projects, then clears it, so clearing can be undone by
 * reopening it. Does nothing if the circuit is already empty.
 */
export async function clearProject(snapshot: { nodes: Node[]; edges: Edge[]; viewport: Viewport }) {
    const project = toProject(snapshot);
    if (project.nodes.length === 0 && project.edges.length === 0) return;
    addRecent(project);
    await requestLoadProject({nodes: [], edges: []});
}
