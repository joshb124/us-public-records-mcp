# US Public Records Lead Tools (MCP server)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-joshb124-us-public-records-mcp-45ae4f6e/badge.svg)](https://www.tensorblock.co/mcp/servers/github-joshb124-us-public-records-mcp-45ae4f6e)


<!-- mcp-name: io.github.joshb124/us-public-records-mcp -->

An MCP server that gives AI agents 9 tools for fresh B2B trigger leads from official US government open data: new trucking authorities and insurance cancellations (FMCSA), contractor license and bond events, new LLC and corporation filings, UCC lien filings, SEC Form D private raises, business entity (KYB) lookups, new real-estate licensees and brokerage moves, newly registered healthcare providers (CMS NPI), and newly licensed Texas insurance agents.

Each tool runs one public [Apify](https://apify.com/tidy_pollock) Actor **on your own Apify account** with your `APIFY_TOKEN`. Apify bills you the Actor's pay-per-event price shown below. This server adds no fee. New Apify accounts include a free monthly usage credit.

Every record links back to the official source it came from (Socrata state portals, FMCSA, SEC EDGAR, CMS NPPES, TREC, TDI).

## Tools

| Tool | Actor | Price |
|---|---|---|
| `fmcsa_carrier_triggers` | [FMCSA Carrier Triggers — New Authority, Insurance Cancellations](https://apify.com/tidy_pollock/fmcsa-carrier-triggers) | $0.02 per trigger-record |
| `contractor_license_triggers` | [Contractor License Triggers (WA, OR, CT)](https://apify.com/tidy_pollock/contractor-license-triggers) | $0.01 per trigger-record |
| `us_new_business_filings` | [New Business Filings & New LLC Leads (Official State Data)](https://apify.com/tidy_pollock/us-new-business-filings) | $0.003 per business-record |
| `ucc_lien_filings_leads` | [UCC Lien Filings — New Financing Statements (CO, CT, OR)](https://apify.com/tidy_pollock/ucc-lien-filings-leads) | $0.005 per ucc-filing |
| `sec_form_d_funding_leads` | [SEC Form D Funding Leads — New Private Raises (EDGAR)](https://apify.com/tidy_pollock/sec-form-d-funding-leads) | $0.01 per form-d-filing |
| `us_business_entity_search` | [Business Entity Search & KYB Lookup (CO, NY, CT, OR, TX)](https://apify.com/tidy_pollock/us-business-entity-search) | $0.003 per entity-result |
| `real_estate_agent_leads` | [Real Estate Agent Leads: New Licensees & Brokerage Moves](https://apify.com/tidy_pollock/real-estate-agent-leads) | $0.004 per agent-record |
| `new_healthcare_provider_npi_leads` | [New Healthcare Providers & Practices (NPI) Weekly Leads](https://apify.com/tidy_pollock/new-healthcare-provider-npi-leads) | $0.004 per provider-record |
| `insurance_agent_license_leads` | [Newly Licensed Insurance Agents & Adjusters (Texas)](https://apify.com/tidy_pollock/insurance-agent-license-leads) | $0.004 per licensee-record |

Every run also has a $0.001 start event. Each tool takes a `maxResults` (or similar) input, and the server caps each run with `MAX_CHARGE_USD` (default `1`).

## Install (local, stdio)

Needs Node.js 18+ and an Apify API token (Apify Console → Settings → API & Integrations).

```json
{
  "mcpServers": {
    "us-public-records": {
      "command": "npx",
      "args": ["-y", "github:joshb124/us-public-records-mcp"],
      "env": {
        "APIFY_TOKEN": "<your Apify token>",
        "MAX_CHARGE_USD": "1"
      }
    }
  }
}
```

- **Claude Desktop:** paste into `claude_desktop_config.json` (Settings → Developer → Edit Config), then restart.
- **Cursor:** paste into `~/.cursor/mcp.json` or `.cursor/mcp.json`.
- **VS Code / Copilot:** add the same server under `"servers"` in `.vscode/mcp.json`.

Optional env: `RUN_TIMEOUT_SECS` (default `300`).

### Docker

```bash
docker build -t us-public-records-mcp https://github.com/joshb124/us-public-records-mcp.git
```

```json
{
  "mcpServers": {
    "us-public-records": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "APIFY_TOKEN", "us-public-records-mcp"],
      "env": { "APIFY_TOKEN": "<your Apify token>" }
    }
  }
}
```

## Use it remotely (no install)

The same 9 tools are available through Apify's hosted MCP server:

```json
{
  "mcpServers": {
    "us-public-records": {
      "url": "https://mcp.apify.com/?tools=tidy_pollock/fmcsa-carrier-triggers,tidy_pollock/contractor-license-triggers,tidy_pollock/us-new-business-filings,tidy_pollock/ucc-lien-filings-leads,tidy_pollock/sec-form-d-funding-leads,tidy_pollock/us-business-entity-search,tidy_pollock/real-estate-agent-leads,tidy_pollock/new-healthcare-provider-npi-leads,tidy_pollock/insurance-agent-license-leads",
      "headers": { "Authorization": "Bearer <your Apify token>" }
    }
  }
}
```

## Example prompts

- "Find motor carriers in Texas whose liability insurance is being cancelled in the next 30 days."
- "List new LLCs formed in Colorado this week in Denver."
- "Which healthcare organizations got a new NPI in Florida last week?"
- "Show Form D filings from the last 3 days raising over $5M."
- "Look up 'Acme' in the New York and Texas business registries."

## Data and compliance

All data comes from official public-records APIs and is returned as published. Contact fields are whatever the agency publishes. If you use this data for outreach, follow the laws that apply to you (for example CAN-SPAM, TCPA and state telemarketing rules).

Not affiliated with or endorsed by Apify or any government agency.

## Development

```bash
npm install
npm test
APIFY_TOKEN=... node src/index.js
```

`tools.json` holds each tool's input schema, copied from the Actor's published input schema.

## License

MIT
