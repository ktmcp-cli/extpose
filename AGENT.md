# AGENT.md — Extpose CLI for AI Agents

This document explains how to use the Extpose CLI as an AI agent.

## Overview

The `extpose` CLI provides Chrome extension analytics, performance monitoring, and review management via the Extpose API. Use it to track extension metrics, analyze trends, and monitor user feedback.

## Prerequisites

```bash
extpose config set --api-key <key>
```

## All Commands

### Config

```bash
extpose config set --api-key <key>
extpose config set --base-url <url>
extpose config show
```

### Extensions

```bash
extpose extensions list                  # List all tracked extensions
extpose extensions list --json           # JSON output
extpose extensions get <extensionId>     # Extension details
```

### Analytics

```bash
extpose analytics <extensionId>                                    # Default analytics
extpose analytics <extensionId> --time-range 30d                   # Last 30 days
extpose analytics <extensionId> --start-date 2024-01-01 --end-date 2024-01-31
extpose analytics <extensionId> --metrics users,installs           # Specific metrics
extpose analytics <extensionId> --json                             # JSON output
```

Time ranges: `7d`, `30d`, `90d`, `1y`

### Performance

```bash
extpose performance <extensionId>                    # Default performance metrics
extpose performance <extensionId> --time-range 7d    # Last 7 days
extpose performance <extensionId> --json             # JSON output
```

### Reviews

```bash
extpose reviews <extensionId>                        # Recent reviews
extpose reviews <extensionId> --rating 1             # Filter by rating (1-5)
extpose reviews <extensionId> --limit 50             # Fetch 50 reviews
extpose reviews <extensionId> --offset 20            # Pagination offset
extpose reviews <extensionId> --sort-by date         # Sort by field
extpose reviews <extensionId> --json                 # JSON output
```

## Tips for Agents

1. Always use `--json` when parsing results programmatically
2. Use `extpose extensions list --json` to get all extension IDs first
3. Analytics and performance support date ranges via `--start-date` and `--end-date`
4. Reviews support filtering by `--rating` (1-5) and pagination with `--limit` and `--offset`
5. Time series data is in `.timeSeries[]` for analytics responses
6. Performance metrics are in `.performance{}` object

## Example Workflows

### Get user count for the last 30 days

```bash
extpose analytics abc123xyz --time-range 30d --json | jq '.metrics.users'
```

### Find 1-star reviews

```bash
extpose reviews abc123xyz --rating 1 --json | jq '.reviews[].text'
```

### Monitor performance issues

```bash
extpose performance abc123xyz --time-range 7d --json | jq '.performance'
```
