/* Accounts and sync (stub: see NOTES.md; the real adapter comes next). */
import app from "./app.js";
export const cloud = { on: false, user: () => null, readOnly: true, sync: async () => {} };
export function initCloud() { app.cloud = cloud; return cloud; }
