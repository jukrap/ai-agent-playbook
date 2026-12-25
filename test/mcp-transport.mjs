import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// The SDK filters the child environment. A portable Linux Node installation
// may need a private library directory even to start the same executable.
// Pass only its loader path to our own test server, never the full environment.
export function testTransport(args, cwd = undefined) {
  const env = process.platform === 'linux' && process.env.LD_LIBRARY_PATH
    ? { LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH } : undefined;
  return new StdioClientTransport({ command: process.execPath, args, cwd, env, stderr: 'pipe' });
}
