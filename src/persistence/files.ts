import {parseProject, serializeProject, type Project} from "@/persistence/project.ts";

export function downloadProject(project: Project, fileName = `${(project.name ?? 'circuit').replace(/[\\/:*?"<>|]+/g, '_')}.circuitflow.json`) {
    const url = URL.createObjectURL(new Blob([serializeProject(project)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

export async function readProjectFile(file: File): Promise<Project> {
    return parseProject(await file.text());
}
