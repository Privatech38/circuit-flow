/*
 * The single time base of the simulation: milliseconds since it was started, not counting pauses.
 * Everything time dependent reads this, so nothing can drift apart.
 */

/** Simulation time accumulated before the last resume. */
let elapsedBeforeResume = 0;
/** `performance.now()` at the last start or resume, or undefined while time is frozen. */
let resumedAt: number | undefined;
/** Set while processing an event that was due at an earlier instant than it is being handled. */
let eventTime: number | undefined;

export function getSimulationTime(): number {
    if (eventTime !== undefined)
        return eventTime;
    return elapsedBeforeResume + (resumedAt === undefined ? 0 : performance.now() - resumedAt);
}

export function isTimeRunning(): boolean {
    return resumedAt !== undefined;
}

export function startTime() {
    elapsedBeforeResume = 0;
    resumedAt = performance.now();
}

export function pauseTime() {
    elapsedBeforeResume = getSimulationTime();
    resumedAt = undefined;
}

export function resumeTime() {
    resumedAt = performance.now();
}

/** Drops a stretch of time, as if the simulation had been paused for it. */
export function skipTime(duration: number) {
    elapsedBeforeResume -= duration;
}

/** Runs a callback as if it was the given instant, so what it records is stamped with that time. */
export function runAt(time: number, callback: () => void) {
    eventTime = time;
    try {
        callback();
    } finally {
        eventTime = undefined;
    }
}
