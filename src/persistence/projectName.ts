import {useSyncExternalStore} from "react";
import {EventEmitter} from "eventemitter3";

export const DEFAULT_PROJECT_NAME = 'Untitled';

let projectName = DEFAULT_PROJECT_NAME;
const nameBus = new EventEmitter();

function subscribe(callback: () => void): () => void {
    nameBus.on('change', callback);
    return () => nameBus.off('change', callback);
}

export function getProjectName(): string {
    return projectName;
}

/** A blank name falls back to the default, so a project is never left without one. */
export function setProjectName(name: string | undefined) {
    const next = name?.trim() || DEFAULT_PROJECT_NAME;
    if (next === projectName) return;
    projectName = next;
    nameBus.emit('change');
}

export function useProjectName(): string {
    return useSyncExternalStore(subscribe, getProjectName);
}
