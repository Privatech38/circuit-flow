import {useSyncExternalStore} from "react";
import {EventEmitter} from "eventemitter3";

/* IDs of the nodes whose signals stay visible when they are not selected, oldest first. */

let watched: readonly string[] = [];
const watchBus = new EventEmitter();

function subscribe(callback: () => void): () => void {
    watchBus.on('change', callback);
    return () => watchBus.off('change', callback);
}

export function toggleWatched(nodeId: string) {
    watched = watched.includes(nodeId) ? watched.filter((id) => id !== nodeId) : [...watched, nodeId];
    watchBus.emit('change');
}

export function useWatchedNodes(): readonly string[] {
    return useSyncExternalStore(subscribe, () => watched);
}
