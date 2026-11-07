---
name: Catalog version detection
description: Avoid incorrect generated clients when package versions come from the pnpm catalog.
---

Set code-generator runtime major versions explicitly when dependencies use pnpm catalog references.

**Why:** Orval could not detect the installed React Query version from this workspace's catalog dependency and defaulted to v4 generation even though the runtime was v5. Generation itself succeeded, so a successful command alone did not establish compatibility.

**How to apply:** When upgrading a generator or a catalog-managed runtime, check generation warnings and configure the actual runtime major instead of relying on automatic detection.
