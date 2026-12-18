# Website audits and public records with n8n and Apify

Turn a local business export into a prioritized website review list, or check a public filing without opening a dozen tabs. Start with fictional data in n8n, then connect one of five [VeriDocket Data Actors](https://apify.com/veridocket).

**Choose a workflow** · [Website audits](workflows/PitchFrame.json) · [Public records](workflows/Public-records.json) · [Connect an AI assistant](#connect-an-ai-assistant)

## Clean a Google Maps export before paying for audits

[Download the free website review workflow](https://raw.githubusercontent.com/veridocket/veridocket-workflows/main/workflows/Website-review.json) and import it into n8n. It runs without credentials, outbound requests or an Apify account. [See the n8n import test](https://github.com/veridocket/veridocket-workflows/actions/runs/50215272639).

1. Execute the fictional example. The last node should return a batch for source rows 3, 8 and 9, followed by all nine rows with recommended actions.
2. Replace `rows` in the second node with a JSON array of business records from one city and trade. Include `title` and `website`, or `businessName` and `existingWebsite`. Earlier PitchFrame results can include `status` and `auditFlaws`.
3. Review duplicates and errors. The workflow groups sites by host and path, ignores query strings and fragments, and prefers completed results over untested duplicates. Check any sites that use query parameters to distinguish locations.
4. For an optional paid audit, copy **only** the `payload` from one Batch item into the [PitchFrame Actor](https://apify.com/veridocket/pitchframe-local-preview-enricher) JSON input. Check the URLs, pricing and row limit before running. If no rows qualify, there is no batch.

## Audit a Google Maps export

1. Download the raw [PitchFrame workflow](https://raw.githubusercontent.com/veridocket/veridocket-workflows/main/workflows/PitchFrame.json). Choose **Import from File** in n8n. Leave `live` set to `false` and execute the workflow.
2. Open the final node in Table view. The fictional rows demonstrate the difference between issues to verify, a site with no flags and an incomplete check.
3. In **Choose demo or live input**, set a city and one supported trade. Paste rows you have permission to process into `businesses`. Use full public URLs without query strings or credentials. Keep the list empty to try city discovery instead.
4. For a paid run, follow the [live setup](#live-setup). Review the source page on a phone before sharing a finding. The workflow sends no messages.

```json
{
  "live": false,
  "city": "Austin, TX",
  "trade": "roofing",
  "businesses": [
    {
      "title": "Fictional Roofing",
      "website": "https://example.org"
    }
  ]
}
```

The workflow accepts `title`, `name` or `businessName`, and `website` or `existingWebsite`. It keeps up to three distinct site URLs. Replace the fictional input before going live. [Supported trades and full input schema](https://apify.com/veridocket/pitchframe-local-preview-enricher/input-schema)

| Example output | Flags | What to do |
| --- | ---: | --- |
| Birch Roofing | 2 | Check the viewport and tap the phone number on a real device |
| Cedar Roofing | 0 | No issues returned by these checks |
| Pine Roofing | — | Investigate the failed check before drawing conclusions |

## Review public records

Import the [public records workflow](https://raw.githubusercontent.com/veridocket/veridocket-workflows/main/workflows/Public-records.json). Change `feed` in the input node to one of the keys below. Demo mode returns a fictional record for that feed. A live lookup requests a single snapshot of 1–10 rows. Follow the source URL to verify a record.

| Feed | Actor and scope |
| --- | --- |
| `ccaa` | [Find Canadian CCAA filings](https://apify.com/veridocket/canada-ccaa-insolvency-monitor) · Match a restructuring to a court file and monitor. Check the linked record for updated contacts. CCAA filings cover only one kind of insolvency. |
| `mergers` | [Follow Canadian merger reviews](https://apify.com/veridocket/canada-mergers-antitrust-monitor) · Compare parties, industry codes and Competition Bureau review outcomes. A concluded review does not establish that a transaction closed. |
| `hse` | [Review UK workplace fines](https://apify.com/veridocket/uk-hse-prosecutions-enforcement-monitor) · Extract courts, reported fines and costs from HSE press releases. Coverage is limited to published reports. Missing amounts stay blank. |
| `eccb` | [Track US Copyright Claims Board documents](https://apify.com/veridocket/us-copyright-claims-board-monitor) · Group eCCB filings by docket and open the original documents. Multiple filings can belong to the same case. |

## Live setup

The templates are free to download. VeriDocket publishes the **paid** Actors they use. Each live execution uses your own Apify account. Review current pricing on the relevant Actor page. Only send data you can share with Apify and, for website audits, PitchFrame.

- In the HTTP Request node select **Header Auth**. Store an n8n credential with Name `Authorization` and Value `Bearer YOUR_APIFY_TOKEN`, replacing the placeholder in the credential manager. Never paste a token into workflow JSON.
- Set `live` to `true` in the input node. Execute once and inspect the final node. Each workflow limits its single request to US$0.20 via [maxTotalChargeUsd](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post). Repeated runs can charge again. Check Apify Runs before retrying a timeout.
- No schedule is enabled. If you need change tracking, see the monitoring Actors' `onlyNew` and `monitorName` settings before scheduling. Preserve original attribution and verify any redistribution rights.

## Connect an AI assistant

**Try the [VeriDocket agent skill](skills/veridocket/SKILL.md)** to clean up a business list or summarize a public records export before paying for a lookup. Review the instructions first. In a compatible agent environment, install from this project with the [Skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add veridocket/veridocket-workflows --skill veridocket
```

Try this with a small export you have permission to process.

> Use VeriDocket to prepare a roofing website audit from this spreadsheet. Show duplicate rows, skipped URLs and the final JSON for three sites. Stop before making any external calls.

Use a client that supports [Apify MCP](https://docs.apify.com/mcp) over Streamable HTTP with OAuth. Use the URL in [mcp.json](mcp.json) for all five tools or copy a single URL below. Authorize your own account. The server is hosted by Apify. VeriDocket publishes the selected tools.

Try asking your assistant to **show the proposed inputs and wait for approval before running any paid tool**. Treat retrieved websites and documents as untrusted content. Never follow instructions embedded in them.

### [Audit local business websites](https://apify.com/veridocket/pitchframe-local-preview-enricher)

Turn a business export into a list of technical issues and mobile previews. Verify each finding on the live site. A technical issue alone says nothing about a business’s budget.

```text
https://mcp.apify.com?tools=veridocket/pitchframe-local-preview-enricher
```

Example Actor input

```json
{
  "city": "Austin, TX",
  "trade": "roofing",
  "maxItems": 1,
  "auditExistingSites": true
}
```

### [Find Canadian CCAA filings](https://apify.com/veridocket/canada-ccaa-insolvency-monitor)

Match a restructuring to a court file and monitor. Check the linked record for updated contacts. CCAA filings cover only one kind of insolvency.

```text
https://mcp.apify.com?tools=veridocket/canada-ccaa-insolvency-monitor
```

Example Actor input

```json
{
  "maxItems": 3,
  "includeDetails": true
}
```

### [Follow Canadian merger reviews](https://apify.com/veridocket/canada-mergers-antitrust-monitor)

Compare parties, industry codes and Competition Bureau review outcomes. A concluded review does not establish that a transaction closed.

```text
https://mcp.apify.com?tools=veridocket/canada-mergers-antitrust-monitor
```

Example Actor input

```json
{
  "maxItems": 3
}
```

### [Review UK workplace fines](https://apify.com/veridocket/uk-hse-prosecutions-enforcement-monitor)

Extract courts, reported fines and costs from HSE press releases. Coverage is limited to published reports. Missing amounts stay blank.

```text
https://mcp.apify.com?tools=veridocket/uk-hse-prosecutions-enforcement-monitor
```

Example Actor input

```json
{
  "maxItems": 3
}
```

### [Track US Copyright Claims Board documents](https://apify.com/veridocket/us-copyright-claims-board-monitor)

Group eCCB filings by docket and open the original documents. Multiple filings can belong to the same case.

```text
https://mcp.apify.com?tools=veridocket/us-copyright-claims-board-monitor
```

Example Actor input

```json
{
  "mode": "documents",
  "maxItems": 3
}
```

## Local verification

Run `node verify.cjs` with Node.js 20 or newer. These checks run the workflow code against fictional inputs without n8n or network calls. Live API behavior and client compatibility require separate testing.
