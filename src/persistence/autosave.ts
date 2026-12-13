import {parseProject, serializeProject, type Project} from "@/persistence/project.ts";

const STORAGE_KEY = 'circuit-flow:project';

/** The project remembered on this device, or null if there is none or it is unreadable. */
export function loadAutosave(): Project | null {
    try {
        const text = localStorage.getItem(STORAGE_KEY);
        return text ? parseProject(text) : null;
    } catch {
        return null;
    }
}

export function writeAutosave(project: Project) {
    try {
        localStorage.setItem(STORAGE_KEY, serializeProject(project));
    } catch {
        // Storage can be full or blocked; the project simply isn't remembered then.
    }
}
