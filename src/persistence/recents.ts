import {useSyncExternalStore} from "react";
import {EventEmitter} from "eventemitter3";
import {DEFAULT_PROJECT_NAME} from "@/persistence/projectName.ts";
import {parseProject, serializeProject, type Project} from "@/persistence/project.ts";

/*
 * Recent projects are snapshots kept in this browser's localStorage, not links to files on disk.
 * An entry is added when a project is saved to a file or opened, not on every autosave.
 */
const STORAGE_KEY = 'circuit-flow:recents';
const MAX_RECENTS = 5;

export interface RecentProject {
    name: string;
    savedAt: number;
    /** The project, serialized as it would be in a file. */
    data: string;
}

const recentsBus = new EventEmitter();

function read(): RecentProject[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((r): r is RecentProject =>
            typeof r?.name === 'string' && typeof r?.savedAt === 'number' && typeof r?.data === 'string');
    } catch {
        return [];
    }
}

// useSyncExternalStore needs a stable snapshot, so the list is only re-read after a change.
let recents = read();

function write(next: RecentProject[]) {
    // Storage can be full or blocked; drop the oldest entries until it fits, else give up quietly.
    for (let list = next; list.length > 0; list = list.slice(0, -1)) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
            recents = list;
            recentsBus.emit('change');
            return;
        } catch { /* try fewer entries */ }
    }
}

export function addRecent(project: Project) {
    const name = project.name ?? DEFAULT_PROJECT_NAME;
    const entry: RecentProject = {name, savedAt: Date.now(), data: serializeProject(project)};
    write([entry, ...recents.filter((r) => r.name !== name)].slice(0, MAX_RECENTS));
}

export function clearRecents() {
    write([]);
}

/** Parses a recent entry; throws a user-readable Error if it has become unreadable. */
export function readRecent(recent: RecentProject): Project {
    return parseProject(recent.data);
}

function subscribe(callback: () => void): () => void {
    recentsBus.on('change', callback);
    return () => recentsBus.off('change', callback);
}

export function useRecents(): readonly RecentProject[] {
    return useSyncExternalStore(subscribe, () => recents);
}
