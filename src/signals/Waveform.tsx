import type {Transition} from "@/simulation/SignalHistory.ts";

export const WAVEFORM_HEIGHT = 24;
const HIGH_Y = 5;
const LOW_Y = WAVEFORM_HEIGHT - 5;

interface WaveformProps {
    transitions: readonly Transition[];
    /** Visible time range, in simulation milliseconds. */
    from: number;
    to: number;
    /** Latest simulated instant; nothing is drawn after it. */
    now: number;
    width: number;
}

/** A digital timing diagram of one port: a step line, filled while the signal is HIGH. */
export function Waveform({transitions, from, to, now, width}: WaveformProps) {
    const x = (time: number) => (time - from) / (to - from) * width;
    const end = Math.min(now, to);

    let high = false;
    let first = 0;
    while (first < transitions.length && transitions[first].time <= from) {
        high = transitions[first].high;
        first++;
    }

    let line = `M0,${high ? HIGH_Y : LOW_Y}`;
    let fill = '';
    let highSince = high ? from : undefined;

    for (let i = first; i < transitions.length && transitions[i].time <= end; i++) {
        const {time, high: next} = transitions[i];
        line += `H${x(time)}V${next ? HIGH_Y : LOW_Y}`;
        if (next) {
            highSince = time;
        } else if (highSince !== undefined) {
            fill += `M${x(highSince)},${LOW_Y}V${HIGH_Y}H${x(time)}V${LOW_Y}Z`;
            highSince = undefined;
        }
    }
    line += `H${x(end)}`;
    if (highSince !== undefined)
        fill += `M${x(highSince)},${LOW_Y}V${HIGH_Y}H${x(end)}V${LOW_Y}Z`;

    return (
        <>
            <path d={fill} className="waveform-fill"/>
            <path d={line} className="waveform-line"/>
        </>
    );
}
