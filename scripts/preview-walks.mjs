// Preserve the old hostel-walk preview command and its default port.
process.env.PORT ||= '4277'
await import('./serve.mjs')
