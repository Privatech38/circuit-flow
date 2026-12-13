import {useState} from "react";
import {InputBase} from "@mui/material";
import {setProjectName, useProjectName} from "@/persistence/projectName.ts";

/** Looks like plain text until hovered or focused, like a Google Docs title. */
export function ProjectName() {
    const name = useProjectName();
    // Only set while editing, so the field follows the store (e.g. after opening a file) otherwise.
    const [draft, setDraft] = useState<string | null>(null);

    const commit = () => {
        if (draft !== null) setProjectName(draft);
        setDraft(null);
    };

    return (
        <InputBase
            value={draft ?? name}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={(e) => e.target.select()}
            onBlur={commit}
            onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                if (e.key === 'Escape') {
                    setDraft(null);
                    (e.target as HTMLInputElement).blur();
                }
            }}
            slotProps={{input: {'aria-label': 'Project name', maxLength: 60, size: Math.max(name.length, 8)}}}
            sx={(theme) => ({
                fontSize: '0.9rem',
                px: 1,
                height: 28,
                borderRadius: 1,
                border: '1px solid transparent',
                '&:hover': {borderColor: theme.palette.divider},
                '&.Mui-focused': {borderColor: theme.palette.primary.main},
            })}
        />
    );
}
