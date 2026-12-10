import type {ReactNode} from 'react';
import {Box, Typography} from '@mui/material';

/** Title bar plus scrollable body for a side panel. */
export function ToolWindow({title, children}: { title: string; children: ReactNode }) {
    return (
        <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <Typography component="h2" variant="h3" sx={{m: 0, px: 1.5, py: 1.25, fontSize: '0.8125rem'}}>
                {title}
            </Typography>
            <Box sx={{flex: 1, minHeight: 0, overflow: 'auto'}}>
                {children}
            </Box>
        </Box>
    );
}
