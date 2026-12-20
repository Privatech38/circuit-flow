// Kept apart from index.ts, which imports the components: components read these while
// their module loads, and importing them from index.ts would be a circular import.
export const MIN_SELECT_BITS = 1;
export const MAX_SELECT_BITS = 4;
export const DEFAULT_SELECT_BITS = 2;

export const MIN_ENCODER_SLOTS = 1;
export const MAX_ENCODER_SLOTS = 8;
export const DEFAULT_ENCODER_SLOTS = 4;
