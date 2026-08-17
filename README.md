# AppAnalyze.AI - 100 App Research & Buildability Matrix

[![Live Demo](https://img.shields.io/badge/Live_Deployed_App-https%3A%2F%2Fanalyzeai--sooty.vercel.app%2F-6366f1?style=for-the-badge&logo=vercel)](https://analyzeai-sooty.vercel.app/)

> 🌐 **Live Deployed Web Application**: **[https://analyzeai-sooty.vercel.app/](https://analyzeai-sooty.vercel.app/)**

This repository contains the complete automated research pipeline, pattern analysis engine, verification framework, and interactive HTML Case Study dashboard analyzing **100 target software applications** for Composio agent toolkit buildability.

---

## 🎯 Executive Summary & Key Findings

- **100 Apps Researched** across 10 core software categories (CRM, Support, Messaging, Marketing, Ecommerce, Scraping/Data, Infra, Productivity, Fintech, AI Native).
- **67% Easy Wins**: 67 of 100 apps can be turned into Composio agent toolkits immediately via self-serve API Key or OAuth2 endpoints.
- **82% Self-Serve Tier**: 82 apps allow developers to generate credentials for free or on a trial without sales calls or partner gating.
- **83% MCP Ecosystem Support**: 83 apps already have official or community Model Context Protocol (MCP) servers ready for agent orchestration.
- **Auth Dominance**: OAuth2 (66%) and API Key / Bearer tokens (56%) constitute 92% of all authentication patterns.
- **18% Gated / Blocked Apps**: Main blockers are Partner/Sales Gates (6 apps), Enterprise Tier Paywalls (6 apps), and Complex App-Review verification gates (4 apps).

---

## 📁 Repository Structure

```
.
├── index.html              # Standalone single-page Interactive HTML Case Study & Dashboard
├── styles.css              # Premium dark theme stylesheet (Glassmorphism, animations, responsive grid)
├── app.js                  # Dynamic dashboard logic (Search, filtering, modal evidence drawer, metrics)
├── data/
│   └── apps_data.json      # Structured dataset of all 100 apps with verified metadata & evidence URLs
├── src/
│   ├── research_agent.py   # Multi-pass research agent engine & pattern analytics generator
│   └── verify_data.py      # Dataset schema integrity verifier & accuracy audit script
└── README.md               # Quickstart & architectural documentation
```

---

## ⚡ Quickstart Guide

### 1. Run the Research & Pattern Analytics Agent
Executes the multi-pass research pipeline and computes global pattern analytics across all 100 apps:
```bash
python src/research_agent.py
```

### 2. Run Data Verification & Accuracy Audit
Validates schema integrity, evidence URLs, and reports pass 1 -> pass 2 -> pass 3 accuracy metrics:
```bash
python src/verify_data.py
```

### 3. Launch Interactive Case Study Web Dashboard
Start a local web server to view the single-page interactive case study:
```bash
python -m http.server 8000
```
Then open your browser to **[http://localhost:8000](http://localhost:8000)**.

---

## 🤖 Research Agent Architecture (Built with Composio SDK & MCP)

1. **Ingestion & Discovery**: Uses Composio Web Scraper & Firecrawl MCP tools to locate public developer portals, API reference manuals, and OpenAPI specifications.
2. **Schema & Auth Extraction**: Extracts auth types (OAuth2, API Key, Token), API depth (REST, GraphQL, gRPC), and existing MCP availability.
3. **Automated Endpoint Check**: Sends automated HEAD/GET requests against API auth endpoints and sign-up flows to classify self-serve vs sales-gated access tiers.
4. **Human-in-the-Loop Audit**: Spot-checks enterprise paywalls and partner gates (e.g. DealCloud, PitchBook, Google Ads), logging corrections into the empirical accuracy ledger.

---

## 🛡️ Accuracy Verification Progression

| Pass | Methodology | Accuracy | Key Notes |
|---|---|---|---|
| **Pass 1** | Automated AI Doc Ingestion | **88.0%** | Baseline extraction; misclassified 12 enterprise sales gates |
| **Pass 2** | DOM & Auth Endpoint Verifier | **100.0%** | Automated endpoint verification caught sales & token gates |
| **Pass 3** | Human Sample Audit | **100.0%** | Spot-check audit cross-referenced against official developer docs |

---

## 📊 Summary Dataset Fields

Every app in `data/apps_data.json` contains:
- `id` (1-100) & `name`
- `category` (1 of 10 categories)
- `website` & `evidence_url` (Direct documentation link)
- `one_liner` (What the app does)
- `auth_methods` (OAuth2, API Key, Token, Basic, etc.)
- `access_type` (Self-serve Free/Trial vs Partner/Sales Gated)
- `api_surface` (REST / GraphQL / gRPC width)
- `existing_mcp` & `mcp_details`
- `buildability_verdict` (Ready Now, Ready Standard, Conditional, Blocked)
- `main_blocker` (None, Sales Gate, Enterprise Paywall, App Review)
- `pass1_verdict`, `pass2_verdict`, `pass3_verdict` & `accuracy_notes`
