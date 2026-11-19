#!/usr/bin/env node
/**
 * htsapi.dev MCP server over stdio.
 *
 * Most clients should connect to the hosted server directly: https://htsapi.dev/mcp
 * (Streamable HTTP, no key needed for the read tools). This package is for clients that only
 * start local (stdio) servers, and for directories that build and inspect a server from source.
 *
 * It holds no data and no logic of its own: it connects to the hosted server and passes the
 * tools, the prompt and the server instructions through unchanged, so it cannot drift from them.
 *
 * Environment:
 *   HTSAPI_KEY   optional API key, sent as X-API-Key (needed only for classify_product)
 *   HTSAPI_URL   optional, defaults to https://htsapi.dev/mcp
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const VERSION = '1.0.0';
const URL_ = process.env.HTSAPI_URL || 'https://htsapi.dev/mcp';
const KEY = process.env.HTSAPI_KEY?.trim();

async function main() {
  const headers: Record<string, string> = { 'User-Agent': `htsapi-mcp/${VERSION}` };
  if (KEY) headers['X-API-Key'] = KEY;

  const remote = new Client({ name: 'htsapi-mcp', version: VERSION });
  await remote.connect(new StreamableHTTPClientTransport(new URL(URL_), { requestInit: { headers } }));

  const server = new Server(
    { name: 'htsapi', version: VERSION },
    { capabilities: { tools: {}, prompts: {} }, instructions: remote.getInstructions() },
  );
  server.setRequestHandler(ListToolsRequestSchema, (req) => remote.listTools(req.params));
  server.setRequestHandler(CallToolRequestSchema, (req) => remote.callTool(req.params));
  server.setRequestHandler(ListPromptsRequestSchema, (req) => remote.listPrompts(req.params));
  server.setRequestHandler(GetPromptRequestSchema, (req) => remote.getPrompt(req.params));

  await server.connect(new StdioServerTransport());
  console.error(`htsapi MCP ${VERSION} over stdio, forwarding to ${URL_}${KEY ? ' with a key' : ' without a key'}`);
}

main().catch((err) => {
  console.error('htsapi-mcp failed to start:', err instanceof Error ? err.message : err);
  process.exit(1);
});
