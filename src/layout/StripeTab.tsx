import {Tooltip} from '@mui/material';
import {TimelineRounded, TuneRounded, WidgetsOutlined} from '@mui/icons-material';
import type {IDockviewPanelHeaderProps} from 'dockview-react';

const icons = {
    components: WidgetsOutlined,
    properties: TuneRounded,
    signals: TimelineRounded,
};

export interface StripeTabParams {
    icon: keyof typeof icons;
}

/** Icon-only tab used to turn an edge group's header into an IntelliJ-style tool window stripe. */
export function StripeTab({api, params}: IDockviewPanelHeaderProps<StripeTabParams>) {
    const Icon = icons[params.icon];
    const placement = api.location.type === 'edge' && api.location.position === 'right' ? 'left' : 'right';

    return (
        <Tooltip title={api.title ?? ''} placement={placement}>
            <span className="stripe-tab" role="img" aria-label={api.title}>
                <Icon fontSize="small"/>
            </span>
        </Tooltip>
    );
}
