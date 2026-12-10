import {type Node, type NodeProps, useReactFlow} from "@xyflow/react";
import {Box, ButtonBase, Popover} from "@mui/material";
import {useRef, useState} from "react";
import {HexColorInput, HexColorPicker} from "react-colorful";
import type {CircuitComponentData} from "@/components/Component.tsx";
import type {LightData} from "@/components/output/Light.tsx";
import {DEFAULT_LIGHT_COLOR} from "@/components/configuration/defaults.ts";

export default function ColorSelector(props: NodeProps<Node<CircuitComponentData>>) {
    const {updateNodeData} = useReactFlow();
    const data = props?.data as LightData | undefined;
    // Local state keeps the picker responsive; the node is updated at most once per frame.
    const [color, setColor] = useState(data?.color || DEFAULT_LIGHT_COLOR);
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const latestColor = useRef(color);
    const pendingFrame = useRef<number | null>(null);

    function changeColor(next: string) {
        setColor(next);
        latestColor.current = next;
        pendingFrame.current ??= requestAnimationFrame(() => {
            pendingFrame.current = null;
            updateNodeData(props.id, {color: latestColor.current});
        });
    }

    return (
        <Box sx={fieldSx}>
            <ButtonBase
                aria-label="Open color picker"
                onClick={(event) => setAnchor(event.currentTarget)}
                sx={{width: 20, height: 20, flexShrink: 0, borderRadius: 1, border: 1, borderColor: 'divider'}}
                style={{backgroundColor: color}}
            />
            {/* Only reports complete, valid hex values and restores the last one on blur. */}
            <HexColorInput color={color} onChange={changeColor} prefixed aria-label="Hex color"/>
            <Popover
                open={anchor !== null}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{vertical: 'bottom', horizontal: 'left'}}
                slotProps={{paper: {sx: {mt: 0.5, p: 2, borderRadius: 2}}}}
            >
                <HexColorPicker color={color} onChange={changeColor}/>
            </Popover>
        </Box>
    );
}

/** Matches the compact outlined inputs next to it. */
const fieldSx = {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    px: 0.75,
    height: 32,
    boxSizing: 'border-box',
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
    '&:focus-within': {borderColor: 'primary.main'},
    '& input': {
        flex: 1,
        minWidth: 0,
        width: '100%',
        border: 0,
        outline: 0,
        background: 'transparent',
        color: 'text.primary',
        font: 'inherit',
        fontSize: '0.8125rem',
    },
} as const;
