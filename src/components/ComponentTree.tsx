import type {ComponentType, SVGProps, ReactElement} from 'react';
import {useCallback, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {type Node, useReactFlow, type XYPosition} from '@xyflow/react';
import {useDraggable} from '@neodrag/react';
import ClockSVG from '@assets/components/input/Clock.svg?react';
import HighSVG from '@assets/components/input/High.svg?react';
import LowSVG from '@assets/components/input/Low.svg?react';
import ButtonSVG from '@assets/components/input/Button.svg?react';
import SwitchSVG from '@assets/components/input/Switch.svg?react';
import LightSVG from '@assets/components/output/Light.svg?react';
import AndGateSvg from '../assets/components/gates/AndGate.svg?react';
import OrGateSvg from '../assets/components/gates/OrGate.svg?react';
import BufferSVG from '../assets/components/gates/BufferGate.svg?react';
import NOTGateSVG from '../assets/components/gates/NotGate.svg?react';
import NANDGateSVG from '../assets/components/gates/NAndGate.svg?react';
import NORGateSVG from '../assets/components/gates/NOrGate.svg?react';
import XORGateSVG from '../assets/components/gates/XOrGate.svg?react';
import XNORGateSVG from '../assets/components/gates/XNOrGate.svg?react';
import MultiplexerSVG from '../assets/components/multiplexer/Multiplexer.svg?react';
import SRLatchSVG from '@assets/components/latches/SRLatch.svg?react';
import DFlipFlopSVG from '@assets/components/latches/DFlipFlop.svg?react';
import JKFlipFlopSVG from '@assets/components/latches/JKFlipFlop.svg?react';
import TFlipFlopSVG from '@assets/components/latches/TFlipFlop.svg?react';
import {Box, Typography} from '@mui/material';
import {LogicGate} from "./gates";
import {Output} from "@/components/output";
import {Input} from "@/components/input";
import {MultiplexerType} from "@/components/multiplexer";
import {Latch} from "@/components/latches";

export default function ComponentTree() {
    const {setNodes, screenToFlowPosition} = useReactFlow();

    const handleNodeDrop = useCallback(
        (nodeType: string, screenPosition: XYPosition) => {
            const flow = document.querySelector('.react-flow');
            const flowRect = flow?.getBoundingClientRect();
            const isInFlow =
                flowRect &&
                screenPosition.x >= flowRect.left &&
                screenPosition.x <= flowRect.right &&
                screenPosition.y >= flowRect.top &&
                screenPosition.y <= flowRect.bottom;

            // Create a new node and add it to the flow
            if (isInFlow) {
                const position = screenToFlowPosition(screenPosition);

                const newNode: Node = {
                    id: crypto.randomUUID(),
                    type: nodeType,
                    position,
                    data: {},
                };

                setNodes((nds) => nds.concat(newNode));
            }
        },
        [setNodes, screenToFlowPosition],
    );

    return (
        <Box sx={{px: 1.5, pb: 1.5, display: 'flex', flexDirection: 'column', gap: 2}}>
            <ComponentCategory label={"Inputs"}>
                <ComponentItem componentID={Input.CLOCK} label={"Clock"} icon={ClockSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Input.HIGH} label={"High"} icon={HighSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Input.LOW} label={"Low"} icon={LowSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Input.BUTTON} label={"Button"} icon={ButtonSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Input.SWITCH} label={"Switch"} icon={SwitchSVG} onDrop={handleNodeDrop}/>
            </ComponentCategory>
            <ComponentCategory label={"Outputs"}>
                <ComponentItem componentID={Output.LIGHT} label={"Light"} icon={LightSVG} onDrop={handleNodeDrop}/>
            </ComponentCategory>
            <ComponentCategory label={"Logic Gates"}>
                <ComponentItem componentID={LogicGate.AND} label={"AND"} icon={AndGateSvg} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.OR} label={"OR"} icon={OrGateSvg} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.NOT} label={"NOT"} icon={NOTGateSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.BUFFER} label={"Buffer"} icon={BufferSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.NAND} label={"NAND"} icon={NANDGateSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.NOR} label={"NOR"} icon={NORGateSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.XOR} label={"XOR"} icon={XORGateSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={LogicGate.XNOR} label={"XNOR"} icon={XNORGateSVG} onDrop={handleNodeDrop}/>
            </ComponentCategory>
            <ComponentCategory label={"Multiplexers"}>
                <ComponentItem componentID={MultiplexerType.MUX} label={"MUX"} icon={MultiplexerSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={MultiplexerType.DMUX} label={"DMUX"} icon={MultiplexerSVG} flip onDrop={handleNodeDrop}/>
                <ComponentItem componentID={MultiplexerType.ENCODER} label={"Encoder"} icon={MultiplexerSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={MultiplexerType.DECODER} label={"Decoder"} icon={MultiplexerSVG} flip onDrop={handleNodeDrop}/>
            </ComponentCategory>
            <ComponentCategory label={"Latches"}>
                <ComponentItem componentID={Latch.SR_LATCH} label={"SR Latch"} icon={SRLatchSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Latch.D_FLIP_FLOP} label={"D flip-flop"} icon={DFlipFlopSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Latch.JK_FLIP_FLOP} label={"JK flip-flop"} icon={JKFlipFlopSVG} onDrop={handleNodeDrop}/>
                <ComponentItem componentID={Latch.T_FLIP_FLOP} label={"T flip-flop"} icon={TFlipFlopSVG} onDrop={handleNodeDrop}/>
            </ComponentCategory>
        </Box>
    )
}

function ComponentCategory({children, label}: ComponentCategoryProps) {
    return (
        <Box component="section" aria-label={label}>
            <Typography component="h3" variant="body2" sx={{color: 'text.secondary', m: 0, mb: 1, fontWeight: 600}}>
                {label}
            </Typography>
            <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 0.75}}>
                {children}
            </Box>
        </Box>
    )
}

function ComponentItem({componentID, label, icon: Icon, flip, onDrop}: ComponentItemProps) {
    const draggableRef = useRef<HTMLDivElement>(null!);
    // Pointer position relative to the tile, so the preview stays under the cursor where it was grabbed.
    const grabOffsetRef = useRef<XYPosition>({x: 0, y: 0});
    const [preview, setPreview] = useState<(XYPosition & {width: number}) | null>(null);

    const movePreview = (event: PointerEvent) => {
        setPreview({
            x: event.clientX - grabOffsetRef.current.x,
            y: event.clientY - grabOffsetRef.current.y,
            width: draggableRef.current.offsetWidth,
        });
    };

    useDraggable(draggableRef, {
        // The tile itself stays put: the side panel clips its overflow, so moving it would hide it.
        transform: () => {},
        onDragStart: ({ event }) => {
            const rect = draggableRef.current.getBoundingClientRect();
            grabOffsetRef.current = {x: event.clientX - rect.left, y: event.clientY - rect.top};
            movePreview(event);
        },
        onDrag: ({ event }) => movePreview(event),
        onDragEnd: ({ event }) => {
            setPreview(null);
            onDrop(componentID, {
                x: event.clientX,
                y: event.clientY,
            });
        },
    });

    const content = (
        <>
            <Box aria-hidden="true" sx={{height: 32, display: 'flex', '& svg': {height: 32}, transform: flip ? 'scaleX(-1)' : 'none'}}>
                <Icon className="component-shape"/>
            </Box>
            <Typography variant="body2" sx={{color: 'text.secondary', fontSize: '0.6875rem', lineHeight: 1.2, textAlign: 'center'}}>
                {label}
            </Typography>
        </>
    );

    return (
        <>
            <Box aria-label={label} ref={draggableRef} sx={tileSx}>
                {content}
            </Box>
            {preview && createPortal(
                <Box
                    aria-hidden="true"
                    style={{left: preview.x, top: preview.y, width: preview.width}}
                    sx={previewSx}
                >
                    {content}
                </Box>,
                document.body,
            )}
        </>
    )
}

const tileSx = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0.5,
    py: 1,
    px: 0.5,
    borderRadius: 2,
    cursor: 'grab',
    userSelect: 'none',
    '&:hover': {bgcolor: 'action.hover'},
    '&:active': {cursor: 'grabbing'},
} as const;

const previewSx = {
    ...tileSx,
    position: 'fixed',
    zIndex: 'tooltip',
    bgcolor: 'action.hover',
    pointerEvents: 'none',
} as const;

interface ComponentCategoryProps {
    children?: ReactElement<ComponentItemProps> | ReactElement<ComponentItemProps>[];
    label: string;
}

interface ComponentItemProps {
    componentID: string;
    label: string;
    icon: ComponentType<SVGProps<SVGSVGElement>>
    flip?: boolean;
    onDrop: (nodeId: string, position: XYPosition) => void
}