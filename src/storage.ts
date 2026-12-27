/**
 * The only module that touches localStorage, so a backend can replace it later.
 * Phase 2 fills this in; the version number lets us migrate the stored shape.
 */
export const STORAGE_VERSION = 1
export const STORAGE_KEY = 'grocery-tracker'
