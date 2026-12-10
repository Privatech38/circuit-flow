import type {Node} from "@xyflow/react";

/** The node's label, or its type and the start of its ID to tell unlabelled nodes apart. */
export function getNodeName(node: Node): string {
    const label = node.data?.label;
    if (typeof label === 'string' && label)
        return label;
    return `${node.type ?? 'node'} · ${node.id.slice(0, 8)}`;
}
