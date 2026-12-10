import {getSimulationTime, isTimeRunning, runAt, skipTime} from "@/simulation/SimulationClock.ts";
import {componentUpdatedBus} from "@/components";

/*
 * Drives all clocks from one timer. A clock's level depends only on the simulation time: HIGH
 * during its first half period, LOW during the second and so on. A late timer (e.g. in a
 * background tab) therefore delays edges, but never shifts clocks against each other.
 */

/** If the timer is later than this, the missed time is skipped instead of replayed. */
const MAX_CATCH_UP_MS = 10_000;
/** Edges closer together than this happen at the same instant (rounding errors). */
const SAME_INSTANT_MS = 1e-6;

type ScheduledClock = {
    halfPeriod: number;
    /** Number of the next edge to process. Edge `n` happens at `n * halfPeriod`. */
    nextEdge: number;
    setOutput: (high: boolean) => void;
};

const clocks: Map<string, ScheduledClock> = new Map();
let timer: ReturnType<typeof setTimeout> | undefined;

function currentEdge(halfPeriod: number): number {
    return Math.floor((getSimulationTime() + SAME_INSTANT_MS) / halfPeriod);
}

/** The level a clock with this half period has right now. */
export function getClockLevel(halfPeriod: number): boolean {
    return currentEdge(halfPeriod) % 2 === 0;
}

/** Adds a clock, or replaces the one with the same ID. */
export function scheduleClock(id: string, halfPeriod: number, setOutput: (high: boolean) => void) {
    // Starting at the current edge brings the output in line right away.
    clocks.set(id, {halfPeriod, setOutput, nextEdge: currentEdge(halfPeriod)});
    wake();
}

export function unscheduleClock(id: string) {
    clocks.delete(id);
    wake();
}

/** (Re)arms the timer for the earliest edge. Does nothing but cancel it while time is frozen. */
export function wake() {
    clearTimeout(timer);
    timer = undefined;
    if (!isTimeRunning() || clocks.size === 0)
        return;
    timer = setTimeout(tick, Math.max(0, nextEdgeTime() - getSimulationTime()));
}

function nextEdgeTime(): number {
    return Math.min(...[...clocks.values()].map((clock) => clock.nextEdge * clock.halfPeriod));
}

function tick() {
    const now = getSimulationTime();
    let time = nextEdgeTime();

    if (now - time > MAX_CATCH_UP_MS) {
        skipTime(now - time);
        wake();
        return;
    }

    // Replay every due instant in order. All clocks sharing one switch before the circuit reacts.
    while (time <= now + SAME_INSTANT_MS) {
        runAt(time, () => {
            for (const clock of clocks.values()) {
                if (clock.nextEdge * clock.halfPeriod <= time + SAME_INSTANT_MS) {
                    clock.setOutput(clock.nextEdge % 2 === 0);
                    clock.nextEdge++;
                }
            }
            componentUpdatedBus.emit('stateChange');
        });
        time = nextEdgeTime();
    }

    wake();
}
