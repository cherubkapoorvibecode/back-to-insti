// Node builds without SQLite still support the original, offline campus.
import { isBuiltin } from 'node:module'
if (isBuiltin('node:sqlite')) await import('./test-circles.mjs')
else console.log('Skipping chat checks. Use Node 24 or newer for a full test.')
