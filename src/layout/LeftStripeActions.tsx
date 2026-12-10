import {useState} from 'react';
import {IconButton, Tooltip} from '@mui/material';
import {TimelineRounded} from '@mui/icons-material';
import type {IDockviewHeaderActionsProps} from 'dockview-react';

/**
 * Buttons at the bottom of the left stripe. Dockview's bottom edge group only spans the space
 * between the side panels, so its toggle lives here to sit in the corner of the page.
 */
export function LeftStripeActions({api, containerApi}: IDockviewHeaderActionsProps) {
    const [open, setOpen] = useState(true);

    // Dockview renders these for every group that has a header.
    if (api.id !== 'left-group')
        return null;

    const toggle = () => {
        containerApi.setEdgeGroupVisible('bottom', !open);
        setOpen(!open);
    };

    return (
        <Tooltip title="Signals" placement="right">
            <IconButton aria-label="Signals" aria-pressed={open} onClick={toggle} className="stripe-button">
                <TimelineRounded fontSize="small"/>
            </IconButton>
        </Tooltip>
    );
}
