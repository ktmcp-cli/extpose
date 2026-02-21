![Banner](https://raw.githubusercontent.com/ktmcp-cli/extpose/main/banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Extpose CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with Extpose.

A production-ready command-line interface for [Extpose](https://extpose.com/) — comprehensive analytics, performance tracking, and review monitoring for Chrome extensions. Track installs, analyze user engagement, monitor performance metrics, and respond to reviews directly from your terminal.

## Features

- **Extension Management** — List and view details for all tracked extensions
- **Analytics Dashboard** — Track installs, active users, and engagement metrics
- **Performance Monitoring** — Monitor load times, memory usage, and crashes
- **Review Management** — Read and filter user reviews by rating
- **Time-series Data** — Analyze trends over 7d, 30d, 90d, or 1y periods
- **JSON Output** — All commands support `--json` for scripting
- **Colorized Output** — Clean terminal output with chalk

## Installation

```bash
npm install -g @ktmcp-cli/extpose
```

## Quick Start

```bash
# Get your API key at https://extpose.com/api
extpose config set --api-key YOUR_API_KEY

# List all tracked extensions
extpose extensions list

# Get analytics for an extension
extpose analytics abc123xyz --time-range 30d

# Check performance metrics
extpose performance abc123xyz --time-range 7d

# Read recent reviews
extpose reviews abc123xyz --limit 20
```

## Commands

### Config

```bash
extpose config set --api-key <key>
extpose config set --base-url <url>
extpose config show
```

### Extensions

```bash
extpose extensions list                     # List all extensions
extpose extensions list --json              # JSON output
extpose extensions get <extensionId>        # Get extension details
```

### Analytics

```bash
extpose analytics <extensionId>
extpose analytics <extensionId> --time-range 30d
extpose analytics <extensionId> --start-date 2024-01-01 --end-date 2024-01-31
extpose analytics <extensionId> --metrics users,installs,engagement
extpose analytics <extensionId> --json
```

### Performance

```bash
extpose performance <extensionId>
extpose performance <extensionId> --time-range 90d
extpose performance <extensionId> --start-date 2024-01-01 --end-date 2024-03-31
extpose performance <extensionId> --json
```

### Reviews

```bash
extpose reviews <extensionId>
extpose reviews <extensionId> --rating 5           # Filter 5-star reviews
extpose reviews <extensionId> --rating 1           # Filter 1-star reviews
extpose reviews <extensionId> --limit 50           # Get 50 reviews
extpose reviews <extensionId> --sort-by date       # Sort by date
extpose reviews <extensionId> --json
```

## JSON Output

All commands support `--json` for structured output:

```bash
extpose extensions list --json | jq '.[0].id'
extpose analytics abc123xyz --json | jq '.metrics.users'
extpose reviews abc123xyz --json | jq '.reviews[] | select(.rating == 1)'
```

## Use Cases

### Monitor Daily Users

```bash
extpose analytics abc123xyz --time-range 7d --json | jq '.timeSeries[] | {date, users}'
```

### Track Performance Issues

```bash
extpose performance abc123xyz --time-range 30d
```

### Respond to Low Ratings

```bash
extpose reviews abc123xyz --rating 1 --limit 10
```

### Automation & CI/CD

```bash
#!/bin/bash
# Alert if users drop below threshold
USERS=$(extpose analytics abc123xyz --json | jq '.metrics.users')
if [ "$USERS" -lt 10000 ]; then
  echo "Alert: User count dropped to $USERS"
fi
```

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts
- **Fast** — Direct API calls, no middleware

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
