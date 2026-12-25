import { projectRoot } from './fs-safety.mjs';
import { PACKAGE_VERSION } from './version.mjs';

async function loadMcp() {
  try {
    const { McpServer } = await import('@modelcontextprotocol/sdk/server/mcp.js');
    const { StdioServerTransport } = await import('@modelcontextprotocol/sdk/server/stdio.js');
    const { registerPlaybookMcpTools } = await import('./mcp-tools.mjs');
    return { McpServer, StdioServerTransport, registerPlaybookMcpTools };
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND' || !/Cannot find package ['"](@modelcontextprotocol\/sdk|zod)['"]/.test(error.message)) throw error;
    throw Object.assign(new Error(
      'Optional MCP dependencies are missing. Install @modelcontextprotocol/sdk@^1.29.0 and zod@^3.25.76 in the same npm prefix as ai-agent-playbook. The records CLI works without them.'
    ), { code: 'aapb.mcp-dependencies-missing', cause: error });
  }
}

export async function runMcpServer({ target = process.cwd() } = {}) {
  const root = await projectRoot(target);
  const { McpServer, StdioServerTransport, registerPlaybookMcpTools } = await loadMcp();
  const server = new McpServer({ name: 'aapb', version: PACKAGE_VERSION });
  registerPlaybookMcpTools(server, { target: root });
  await server.connect(new StdioServerTransport());
  return server;
}
