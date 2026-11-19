# Stdio MCP server that forwards to the hosted server at https://htsapi.dev/mcp.
# Used by MCP directories (e.g. Glama) to build and inspect the server; most users want the hosted URL.
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY src ./src
RUN npm ci && npm cache clean --force
ENTRYPOINT ["node", "dist/index.js"]
