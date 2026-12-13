import type {Edge, Node, Viewport} from "@xyflow/react";
import {componentRegistry} from "@/components/ComponentRegistry.ts";
import {getProjectName} from "@/persistence/projectName.ts";

/*
 * A saved project is React Flow's own `toObject()` snapshot ({nodes, edges, viewport}),
 * wrapped with a format marker so files can be recognised and migrated later.
 */
export const PROJECT_FORMAT = 'circuit-flow';
export const PROJECT_VERSION = 1;

export interface Project {
    name?: string;
    nodes: Node[];
    edges: Edge[];
    viewport?: Viewport;
}

interface ProjectFile extends Project {
    format: typeof PROJECT_FORMAT;
    version: number;
}

/** Drops transient UI state (selection, dragging, measured size) that should not be persisted. */
export function toProject(snapshot: { nodes: Node[]; edges: Edge[]; viewport: Viewport }): Project {
    return {
        name: getProjectName(),
        nodes: snapshot.nodes.map((node) => {
            const copy = {...node};
            delete copy.selected;
            delete copy.dragging;
            delete copy.measured;
            return copy;
        }),
        edges: snapshot.edges.map((edge) => {
            const copy = {...edge};
            delete copy.selected;
            return copy;
        }),
        viewport: snapshot.viewport,
    };
}

export function serializeProject(project: Project): string {
    const file: ProjectFile = {format: PROJECT_FORMAT, version: PROJECT_VERSION, ...project};
    return JSON.stringify(file, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPosition(value: unknown): boolean {
    return isRecord(value) && Number.isFinite(value.x) && Number.isFinite(value.y);
}

/** Parses and validates saved project text. Throws an Error with a user-readable message. */
export function parseProject(text: string): Project {
    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch {
        throw new Error('The file is not valid JSON.');
    }
    if (!isRecord(raw) || !Array.isArray(raw.nodes) || !Array.isArray(raw.edges))
        throw new Error('The file is not a CircuitFlow project.');
    if (typeof raw.version === 'number' && raw.version > PROJECT_VERSION)
        throw new Error('The file was saved by a newer version of CircuitFlow.');

    const nodeIds = new Set<string>();
    for (const node of raw.nodes) {
        if (!isRecord(node) || typeof node.id !== 'string' || !isPosition(node.position))
            throw new Error('The project contains a malformed component.');
        if (typeof node.type !== 'string' || !(node.type in componentRegistry))
            throw new Error(`The project uses an unknown component: ${String(node.type)}.`);
        nodeIds.add(node.id);
    }
    for (const edge of raw.edges) {
        if (!isRecord(edge) || typeof edge.id !== 'string' || typeof edge.source !== 'string'
            || typeof edge.target !== 'string')
            throw new Error('The project contains a malformed wire.');
        if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target))
            throw new Error('The project contains a wire to a missing component.');
    }

    const viewport = isRecord(raw.viewport) && Number.isFinite(raw.viewport.x)
        && Number.isFinite(raw.viewport.y) && Number.isFinite(raw.viewport.zoom)
        ? raw.viewport as unknown as Viewport : undefined;
    const name = typeof raw.name === 'string' ? raw.name : undefined;
    return {name, nodes: raw.nodes as Node[], edges: raw.edges as Edge[], viewport};
}
