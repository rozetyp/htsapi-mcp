# htsapi.dev MCP server

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/Model_Context_Protocol-server-8A2BE2)](https://modelcontextprotocol.io)
[![No key to read](https://img.shields.io/badge/read%20tools-no%20key%20needed-brightgreen)](https://htsapi.dev/developer-guide)

Give your AI agent what a customs classifier reads when it picks a US tariff code:

- the **Harmonized Tariff Schedule** (USITC) one level at a time, with its section and chapter notes and the General Rules of Interpretation;
- **over 222,500 CBP rulings, more than 99.9% of CBP's CROSS database**, in full text, each with its status: revoked or modified, by which ruling, and where the goods went;
- **what CBP's rulings quote and decide on a heading**: the Explanatory Note passages and legal notes CBP relied on, grouped across rulings, with what each ruling concluded;
- **what importers paid** on a code from a country in the latest 3 months of US Census data;
- **the total duty on an entry today**: the base rate plus Section 301, 232 and the other Chapter 99 duties in force, each with its heading.

Your agent classifies; the importer decides. Everything is guidance from public sources, not legal advice or a binding ruling. Why sources rather than a code from us: [htsapi.dev/method](https://htsapi.dev/method).

## What you can ask

- *"What HTS code fits a stainless steel vacuum bottle made in China, and what did importers actually pay on it?"*
- *"What is the total duty today on cotton T-shirts from Vietnam, 6109.10.00.12, on a $5,000 shipment?"*
- *"Has CBP ruled on silicone baking mats? Are those rulings still in force?"*
- *"What do CBP's rulings say separates heading 9021 from 6406 for shoe insoles?"*
- *"Read ruling N046655 and tell me whether anything revoked or modified it."*
- *"Write a classification file for a battery-powered milk frother from Vietnam."* (the `classification_file` prompt)

## Connect

The hosted server is `https://htsapi.dev/mcp` (Streamable HTTP). The read tools need no key and no signup.

**Claude (claude.ai, desktop, mobile):** [Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=htsapi.dev&connectorUrl=https%3A%2F%2Fhtsapi.dev%2Fmcp) opens the custom-connector dialog filled in. By hand: Settings, Connectors, Add custom connector, URL `https://htsapi.dev/mcp`.

**Claude Code**

```bash
claude mcp add --transport http htsapi https://htsapi.dev/mcp
```

**Cursor, Windsurf, Cline and other clients**

```json
{
  "mcpServers": {
    "htsapi": { "url": "https://htsapi.dev/mcp" }
  }
}
```

With a key, add `"headers": { "X-API-Key": "YOUR_KEY" }` next to `"url"` (or `--header "X-API-Key: YOUR_KEY"` in Claude Code).

### Clients that only run local servers

This repository is a stdio server that forwards to the hosted one. It has no data or logic of its own, so its tools are always the hosted server's. Requires Node 18+.

```json
{
  "mcpServers": {
    "htsapi": {
      "command": "npx",
      "args": ["-y", "github:rozetyp/htsapi-mcp"],
      "env": { "HTSAPI_KEY": "optional, only for classify_product" }
    }
  }
}
```

## Tools

| Tool | Returns |
|---|---|
| `lookup_hts_code` | The schedule one level at a time: sections and chapters, a chapter's headings, a heading's subheadings, a line's rates and the rulings under it. |
| `get_notes` | A code's section and chapter notes, or, without a code, the General Rules of Interpretation. |
| `heading_scope` | What CBP's rulings quote and decide on a heading. Give the product to get what decides for it first. |
| `search_rulings` | CBP rulings for a product described in plain words, with status and the codes they point to. |
| `rulings_under_code` | Every ruling under a code, and the rulings CBP revoked off it with where the goods went. |
| `get_ruling` | One ruling: full text, codes, status, what revoked or modified it, and what it cites. |
| `importers_paid` | What importers from a country paid on a code in the latest 3 Census months: history, not the duty owed. |
| `calculate_duty` | Total duty on an entry today, layer by layer. When a fact about the goods decides (metal content, a vehicle part, an exclusion), it returns the question and the total for each answer. |
| `classify_product` | Our own classifier's suggestion, a second opinion. Needs a key; 1 credit. |

Prompt `classification_file`: the method and the eight sections of a broker's classification file. The server's instructions walk an agent through the method: facts, GRI 1 with the notes, GRIs 2 to 6, a check against rulings and their status, then the report.

How well it works, measured on 54 CBP cases with each case's own ruling hidden: [htsapi.dev/classification-accuracy](https://htsapi.dev/classification-accuracy).

## Total duty

Also a page, no agent needed: [htsapi.dev/duty-calculator](https://htsapi.dev/duty-calculator).

- It gives one total only when nothing it was not told could change it. Otherwise it asks, or says the goods are not covered (drones, polysilicon, goods of Russia, and a few more).
- The rules come from one release of the tariff schedule, and each answer states the entry dates they hold for. Other dates are refused.
- Checked on 600 code and country pairs against what importers paid in October 2026: one total for 340 of them, 2 of those did not match. Some rules were fixed after seeing these results.

## Limits and price

- No key: the eight read tools, 50 calls a day per IP, 10 a minute.
- Prices, and what a key adds: [htsapi.dev](https://htsapi.dev).

## Not covered

Anti-dumping and countervailing duties, excise taxes and customs fees, other agencies' rules, court opinions, and the full text of the WCO Explanatory Notes (only the passages CBP quotes in its rulings). Counts, freshness and what is missing: [htsapi.dev/corpus](https://htsapi.dev/corpus).

## Also

- REST API over the same data: [htsapi.dev/docs](https://htsapi.dev/docs)
- For agents: [htsapi.dev/llms.txt](https://htsapi.dev/llms.txt)
- Contact: hello@htsapi.dev

## License

MIT for this repository. The data comes from USITC, US Customs and Border Protection and the US Census Bureau; htsapi.dev is independent and not affiliated with them.
