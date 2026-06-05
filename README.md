# Trade Blotter

**Real-Time Trading Blotter — Consolidated Design & Delivery Document**

.NET 10 • React + TypeScript • SignalR • Zustand • MUI • AG Grid

---

## Contents

- [1. Running It Locally](#1-running-it-locally)
- [2. AI Tools & Usage](#2-ai-tools--usage)
- [3. Problem Statement](#3-problem-statement)
- [4. High-Level Design](#4-high-level-design)
- [5. Architecture Decision Record](#5-architecture-decision-record)
- [6. Data Model](#6-data-model)
- [7. API Design](#7-api-design)
- [8. Low-Level Design](#8-low-level-design)
- [9. Event Generator Design](#9-event-generator-design)
- [10. UI Design](#10-ui-design)
- [11. Testing Strategy & Confidence in Correctness](#11-testing-strategy--confidence-in-correctness)

---

## 1. Running It Locally

### Requirements

- .NET SDK 10  (backend + tests)
- Node.js 20+  (frontend + tests)
- A modern desktop browser
- Two free local ports: 5184 (backend), 5173 (frontend)

### Stack

| Tier | Technologies |
|------|--------------|
| **Backend** | .NET 10 Web API + SignalR, in-memory store, Swagger. |
| **Frontend** | React + TypeScript (Vite), Zustand, MUI, AG Grid, @microsoft/signalr, notistack. |

### Run (two terminals)

1) Backend → `http://localhost:5184`

```bash
cd backend/TradeBlotter
dotnet run --launch-profile http
```

Swagger UI (manual API testing): `http://localhost:5184/swagger`

2) Frontend → `http://localhost:5173`

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173 (open 2+ tabs to see live propagation).

### Using It

- **Add Trade** — top-right; pick symbol/side, enter quantity/price.
- **Update / Cancel** — per-row buttons (cancel asks to confirm; cancel is terminal).
- **Start/Stop Simulator** — toggles the backend event generator (Algo-1 / Bot-2 / Quant-3 add/amend/cancel ≈60/30/10). State syncs across all tabs.
- **Connection chip** — connected / reconnecting / disconnected.

### Run the Tests

```bash
cd backend  && dotnet test     # 34 tests
cd frontend && npm test        # 24 tests
```

---

## 2. AI Tools & Usage

### Tool

**Claude Code (Anthropic)** — Claude Opus / Sonnet, run from the terminal as an agentic pair-programmer with direct file-system and shell access. Used to scaffold the projects, write backend + frontend code, run and verify the app, write the test suites, and produce this documentation.

### How It Was Used (working style)

- **Spec-first:** I authored a clarified requirement spec (scope, data model, lifecycle, acceptance criteria) and handed it to the model as the source of truth.
- **Incremental & verifiable:** each step ended with the model building and running the code (dotnet build/run, npm build, curl the endpoints, run tests) — every increment was proven before moving on.
- **Version-aware:** adapted to the actually-installed library versions (.NET 10, AG Grid v35 Theming API + module registration, MUI v9, SignalR v10).
- **Reviewed & steered:** I reviewed each diff and corrected course with focused follow-ups (UI polish, cross-tab sync, tests, docs).

### Prompts (in order, with follow-ups)

**Prompt 1 — Workspace setup**

> "In this bsp directory create three folders: one for the backend (.NET), one for the frontend (React), and one for other docs."

**Prompt 2 — Spec + scaffold (foundational)**

> "Here is the full problem statement and my clarified requirements for a Trade Blotter
>  […pasted spec: shared blotter; add/update/cancel; grid newest-first with columns TradeID/Time/Trader/Symbol/Side/Qty/Price/Status; backend-generated IDs; only qty/price editable; cancel is a terminal soft status; SignalR push, no polling; event payload = type + full trade + actor; backend event generator ~60/30/10 with fake users Algo-1/Bot-2; start/stop button; in-memory store; lifecycle Add→New→Amended\*→Cancelled; acceptance criteria].
> Create this project: a .NET backend with a testable Swagger setup, a React UI. Use Zustand, MUI, SignalR, and AG Grid. Make sure the frontend and backend both run and communicate."

Actual requirements were explained in more details in 2-3 more follow up prompts

**Prompt 3.1 — Real-time + UX fixes**

> "Two things in the UI: (1) the Start/Stop Simulator button should reflect the started/stopped state across different tabs; (2) the AG Grid fills the whole screen and the action buttons are stranded far apart from the other columns — fix the layout."

**Prompt 3.2 — Real-time + UX fixes**

> "Fix the cancel issue, cancel is soft delete not hard delete, row should not be removed from UI."

**Prompt 4 — Tests**

> "Write test cases for both frontend and backend using the acceptance criteria and requirements I shared earlier. Use clear method names and cover all the requirements."

**Prompt 5 — AI usage doc**

> "Consolidate our major session chat prompts for an audit purpose, in a text file –"AI Prompts.txt"."

**Prompt 6 — This consolidated document**

> "Consolidate the four docs AI Prompts.txt, Requirements.txt, HLD&LLD Designs.docx, Testing and Acceptance.txt into one Word document, no redundancy, with clear diagrams, humanly understandable, problem statement verbatim."

Throughout, smaller steering instructions were given as the model showed diffs, e.g. "make cancel terminal so updates after cancel are a no-op", "resync state on reconnect", "serialize enums as strings on both REST and SignalR".

### AI Artifacts Produced

| Category | Artifacts |
|----------|-----------|
| **Code** | backend/TradeBlotter/** (Models, TradeStore, EventGenerator, TradeHub, Controllers, Program.cs); frontend/src/** (api client + signalr, Zustand store, MUI components). |
| **Tests** | backend/TradeBlotter.Tests/** (34 xUnit + HubSpy); frontend/src/**/*.test.ts(x) (24 Vitest + factories/setup). |
| **Documentation** | README.md, DESIGN.txt, deliverables.txt, AI Usage.txt, TEST_CASES.md, and this consolidated Word document. |

### Human vs AI

| Role | Contribution |
|------|--------------|
| **Human** | The idea, the clarified requirement spec, all decisions and acceptance criteria, choice of stack, code review, and the steering follow-ups. |
| **AI** | Scaffolding, implementation, library-version adaptation, running/verifying, tests, and drafting the documentation from the spec. |

---

## 3. Problem Statement

*Reproduced verbatim from the assignment brief and the author's requirement clarification.*

### 3.1 Given Problem Statement

**General Requirements**

- Each solution should have a front end, a backend, with real-time notifications between them.
- The solution should include an event generator that simulates other users making changes, which can then flow into the UI.

**Project Chosen**

Trade Blotter

**Project Requirements**

- A UI where a user can Add or update trades. [Also Cancel trades — added by me].
  - This is typically done with the latest trades in a grid at the top.
- Should simulate other users Adding, Editing, and Cancelling trades.

**Submission Requirements**

1. In a Zip file or on a publicly accessible repository (i.e. GitHub or similar).
2. A working application with instructions on how to run it locally.
3. A document saying what AI tools were used, and how they were used, including any AI artifacts, prompts, etc.
4. How have you gained confidence in the correctness of the application, edge cases, etc.

### 3.2 Requirement Clarification

**Goal:** A live trade blotter where I can add, update, and cancel trades, with simulated "other users" generating activity that shows up in real time.

**Scope**

- **In:** one shared blotter, add/update/cancel trades, a grid with newest trades on top, real-time updates pushed to the UI, and an event generator simulating other users.
- **Out:** real exchanges/market data, auth/permissions, settlement, P&L, history/audit, mobile.

**Functional clarifications from the problem statement**

- Grid shows newest activity first.
- Columns: Trade ID, Time, Trader, Symbol, Side, Quantity, Price, Status.
- Trade ID is generated by the backend.
- Add requires Symbol, Side (Buy/Sell), Quantity, Price.
- Update: only Quantity and Price are editable; Symbol/Side stay fixed.
- Cancel is a soft status change; the row stays visible but marked "Cancelled" (struck-through), and can't be edited after.

**Real-time clarifications from the problem statement**

- Use SignalR to push changes; no polling, no manual refresh.
- Every change (mine or simulated) is broadcast to all connected clients.
- Event payload = action type (created/updated/cancelled) + the full trade.
- Latency just needs to feel instant for a demo (well under a second).

**Event generator clarifications from the problem statement**

- Runs on the backend, emits the same events a real user would.
- Produces a mix of add/update/cancel (roughly 60/30/10), one event every few seconds.
- Uses a small fixed list of symbols and plausible prices/quantities.
- Attributed to a couple of fake users (e.g. "Algo-1", "Bot-2").
- Added by me: a start/stop button in the UI for the event generator.

**Non-functional clarifications from the problem statement**

- Single user + a handful of browser tabs; a few hundred trades max.
- In-memory store is fine (persistence optional).
- Modern desktop browser only.

**Assumptions Made**

- One book, all tabs see the same data.
- All activity is simulated.
- Cancel is terminal; no reinstating.
- Everything in memory as to run locally is a requirement.
- Handle two edits to the same trade at once? (last-write-wins for the demo purpose).

**Acceptance Criteria**

1. I can add a trade and it appears instantly in every open tab.
2. I can update quantity/price and the row updates and rises to the top everywhere.
3. I can cancel a trade; it stays visible, marked cancelled, and isn't editable.
4. The generator produces ongoing activity that shows up live with highlights.
5. Refreshing/reconnecting still shows the correct current state.

---

## 4. High-Level Design

**Goal:** A live, shared trade blotter. A user adds/updates/cancels trades; a backend simulator mimics other users. Every change is pushed to all browsers in real time.

### 4.1 System Architecture

```
+-------------------------------+         +--------------------------------+
| FRONTEND — React SPA          |         | BACKEND — .NET Web API         |
|  - AG Grid (trade grid)       |  REST → |  - Trades / Generator Controllers
|  - Zustand store              |         |  - TradeStore (in-memory)      |
|  - SignalR client             | ← SignalR  - TradeHub (SignalR)         |
|  - MUI + notistack toasts     |         |  - EventGenerator (background) |
+-------------------------------+         +--------------------------------+
```

**Channels:** Commands flow over REST (POST/PUT). State changes are broadcast back to every connected client over the SignalR hub via the `TradeEvent` and `GeneratorState` messages.

### 4.2 Command + Fan-out Flow

```
1. Trigger                 →   2. Mutate + Broadcast            →   3. Apply
User or Bot performs           TradeStore updates state and          Each client updates its
add / update / cancel          emits TradeEvent to ALL clients       Zustand store → grid + toast
```

The actor's own action is reflected through the same broadcast — a single source of truth, so a user's action and another user's action travel one identical code path.

### 4.3 Key Properties

- Real-time: SignalR WebSockets, no polling.
- Stateless commands; state lives server-side (in-memory).
- One shared book; all tabs converge on the same data.
- Resync on (re)connect via `GET /trades`.

---

## 5. Architecture Decision Record

| Decision | What | Why | Trade-off |
|----------|------|-----|-----------|
| **ADR-1 — Real-time transport: SignalR** | SignalR over raw WebSockets / SSE / polling. | First-class .NET support, auto-reconnect, typed hub methods, JSON protocol. | .NET coupling (acceptable — backend is .NET). |
| **ADR-2 — Server-authoritative state** | UI never optimistically mutates; it renders what the server broadcasts. | One source of truth; own and others' actions take one code path. | Tiny round-trip latency on own actions (fine for a demo). |
| **ADR-3 — In-memory store** | ConcurrentDictionary, no database. | Requirement is "runs locally"; a few hundred trades; persistence optional. | State lost on restart (acceptable). |
| **ADR-4 — Frontend state: Zustand** | Zustand over Redux / Context. | Minimal boilerplate, selector-based re-renders, easy to unit-test. | — |
| **ADR-5 — Grid: AG Grid** | AG Grid Community. | Sort/filter, per-row styling, performant updates, getRowId for in-place updates. | — |
| **ADR-6 — Generator in-process** | Background task inside the API, controlled via REST, state broadcast. | Emits the exact events a real user would; trivially demoable; cross-tab sync. | — |
| **ADR-7 — Cancel is terminal & soft** | Cancel sets status only; row stays; no reinstating; updates after = no-op. | Matches blotter semantics and the stated assumption. | — |
| **ADR-8 — Concurrency: last-write-wins** | No locking/versioning on concurrent edits. | Demo scope; ConcurrentDictionary keeps the store thread-safe. | — |

---

## 6. Data Model

### 6.1 Trade

| Field | Type | Notes |
|-------|------|-------|
| `tradeId` | string | Backend-generated, unique ("TRD-{n}"). |
| `symbol` | string | From a fixed list; FIXED after booking. |
| `side` | enum | Buy \| Sell; FIXED after booking. |
| `quantity` | decimal | Positive; editable. |
| `price` | decimal | Positive; editable. |
| `trader` | string | Actor of the last action (user or bot). |
| `status` | enum | New \| Amended \| Cancelled. |
| `updatedAt` | timestamp | Set on every change; grid sorts DESC on this. |

### 6.2 Trade Lifecycle

```
Add  →  New  →  Amended (repeatable)  →  Cancelled (terminal)
```

### 6.3 Invariants

- symbol / side immutable post-create.
- quantity > 0, price > 0.
- Cancelled is absorbing: Update / Cancel on it is a no-op.
- updatedAt monotonically advances per trade.

### 6.4 TradeEvent (wire payload)

| Field | Type | Notes |
|-------|------|-------|
| `type` | enum | Created \| Updated \| Cancelled. |
| `trade` | Trade | The full current trade. |
| `actor` | string | Who caused it. |

**Storage:** `ConcurrentDictionary<string, Trade>`, key = tradeId. Enums are serialized as strings on both REST and SignalR so client and server always agree.

---

## 7. API Design

### 7.1 REST Endpoints

Base URL: `http://localhost:5184`

| Method | Route | Success | Purpose / Errors |
|--------|-------|---------|------------------|
| **GET** | `/trades` | 200 [Trade] | Initial load, newest-first. |
| **POST** | `/trades` | 201 Trade | Create (assigns id + New). 400 on invalid symbol/qty/price. |
| **PUT** | `/trades/{id}` | 200 Trade | Amend qty/price → Amended. 404 unknown, 400 invalid. |
| **POST** | `/trades/{id}/cancel` | 200 Trade | Cancel (terminal). 404 unknown. |
| **GET** | `/generator/status` | 200 {running} | Simulator state. |
| **POST** | `/generator/start` | 200 {running} | Start simulator. |
| **POST** | `/generator/stop` | 200 {running} | Stop simulator. |

Swagger UI for manual testing: `http://localhost:5184/swagger`.

### 7.2 Request Bodies

```
CreateTradeRequest { symbol, side, quantity, price, trader? }
UpdateTradeRequest { quantity, price }
```

### 7.3 SignalR (hub /hubs/trades)

| Server → client message | Payload |
|-------------------------|---------|
| `TradeEvent` | { type, trade, actor } |
| `GeneratorState` | { running } |

**CORS:** restricted to SPA origins (5173 / 3000), credentials allowed for the hub.

---

## 8. Low-Level Design

### 8.1 Backend

**TradeStore (singleton)**

- `GetAll()` — snapshot ordered by updatedAt desc.
- `Create(req, actor)` — new id, status New, broadcast Created.
- `Update(id, req, actor)` — if exists & not Cancelled: set qty/price, Amended, updatedAt, broadcast Updated; else no-op/null.
- `Cancel(id, actor)` — if exists & not Cancelled: Cancelled, broadcast.
- `ActiveTrades()` — non-cancelled (used by generator).
- `Broadcast(...)` — hub.Clients.All.SendAsync("TradeEvent", evt).

**Thread-safety:** `ConcurrentDictionary` + `Interlocked` id sequence.

**Controllers & Hub**

- TradesController / GeneratorController — thin: validate → delegate to store/generator → map to status codes.
- TradeHub — empty Hub (server pushes only; clients don't invoke methods).

### 8.2 Frontend

| Module | Responsibility |
|--------|----------------|
| `api/client.ts` | Typed fetch wrappers; throws on non-OK. |
| `api/signalr.ts` | Builds HubConnection (withAutomaticReconnect); onTradeEvent, onGeneratorState. |
| `store/tradeStore.ts` | Zustand: trades[], connection, flashes{}. setTrades (sort desc), applyEvent (upsert + re-sort + flash), clearFlash, setConnection. |
| `App.tsx` | Orchestrates initial GET, hub wiring, reconnect resync, flash expiry, dialog handlers, generator toggle. |
| `components` | Toolbar, TradeGrid, AddTradeDialog, UpdateTradeDialog. |

---

## 9. Event Generator Design

**Purpose:** Simulate other users so activity flows into the UI continuously.

### 9.1 Mechanics

- In-process background loop (Task) inside the API; singleton EventGenerator.
- Tick every 2–4s (randomized) while running.
- Action mix ≈ 60% Create / 30% Update / 10% Cancel (falls back to Create if no active trades).
- Fixed symbol universe: AAPL, MSFT, GOOG, AMZN, TSLA, NVDA, META, JPM.
- Plausible random qty (100–5000) and price (≈10–510).
- Actors: Algo-1 / Bot-2 / Quant-3.
- Emits via the SAME TradeStore methods a real user uses → identical events.

### 9.2 Control

- `Start()` / `Stop()` toggle a volatile _running flag + CancellationTokenSource.
- Start is idempotent.
- Start/Stop broadcast GeneratorState so the Start/Stop button syncs across tabs.
- Resilient: per-tick try/catch; cancellation ends the loop cleanly.

---

## 10. UI Design

### 10.1 Layout

```
+------------------------------------------------------------------------+
| Trade Blotter   [connection chip]      [Start/Stop Simulator]  [Add Trade] |
+------------------------------------------------------------------------+
| AG Grid (fills width):                                                 |
| Trade ID | Time | Trader | Symbol | Side | Quantity | Price | Status | Actions (Edit / Cancel)
| …rows, newest changed on top…                                         |
+------------------------------------------------------------------------+
                                              [ toasts appear bottom-right ]
```

### 10.2 Behaviour

- Grid sorts by Time desc → newest changed on top.
- Columns flex to fill width; Actions column sits at the end (no stranded gap).
- Row flash on change: **green** = Created, **amber** = Updated, **red** = Cancelled (≈1.2s).
- Cancelled rows: greyed, italic, strike-through; Edit/Cancel disabled.
- Toast names actor + action, e.g. "Algo-1 amended TRD-12 (MSFT)".
- Connection chip: connected / reconnecting / disconnected.
- Add dialog: Symbol (select), Side (select), Quantity, Price; submit disabled until valid.
- Update dialog: shows "SYMBOL · SIDE (fixed)"; edits qty/price only.
- Cancel: confirm guard (terminal action). Side colour-coded (Buy green / Sell red).

**State source:** Zustand store, fed only by SignalR events + the initial fetch.

---

## 11. Testing Strategy & Confidence in Correctness

**Approach:** heavy unit coverage on logic, light manual/API checks for plumbing. 58 automated tests in total (34 backend + 24 frontend), all passing.

### 11.1 Backend Tests — xUnit + Moq (34)

The hub is mocked via `HubSpy`, which records every broadcast so event payloads are asserted, not just return values.

- **TradeStoreTests:** lifecycle New → Amended → Cancelled, backend-generated unique ids, symbol/side immutability, terminal-cancel no-op, idempotent cancel, newest-first ordering, correct broadcast type/actor per action.
- **EventGeneratorTests:** start/stop, idempotent start, emits real trade events.
- **Controller tests:** validation (symbol/qty/price), status codes 201/400/404/200, generator start/stop/status.

### 11.2 Frontend Tests — Vitest + Testing Library (24)

- **tradeStore:** newest-first sort, created-on-top, amend-in-place (no duplicate row), cancelled stays visible, flash tagging, connection state.
- **Dialogs:** required-field capture, qty/price validation, symbol/side fixed.
- **Toolbar:** connection display, Start/Stop labelling, callbacks.
- **API client:** every REST endpoint contract + error-on-non-OK (fetch mocked).

### 11.3 Manual / Integration Verification

- POST /trades returns a backend-assigned TRD-1 with status New; GET /trades returns newest-changed-first.
- Started the generator and observed a realistic New/Amended/Cancelled mix attributed to Algo-1 / Bot-2 / Quant-3.
- /hubs/trades/negotiate returns 200; the client subscribes to TradeEvent; reconnect re-fetches state.
- /swagger serves 200; both apps serve (5184 / 5173) with CORS configured for the SignalR origin.
- Two-tab smoke test: add/update/cancel and Start/Stop propagate live everywhere (acceptance criteria).

### 11.4 Edge Cases Considered & Handled

| Edge case | Handling |
|-----------|----------|
| **Cancel is terminal** | Update/cancel on a cancelled trade is a no-op server-side; UI disables the buttons. |
| **Concurrent edits** | Last-write-wins (documented); ConcurrentDictionary keeps the store thread-safe. |
| **Invalid input** | Server rejects empty symbol / non-positive qty or price (400); dialogs disable submit until valid. |
| **Reconnect / refresh** | withAutomaticReconnect; on reconnect the client re-fetches GET /trades to resync. |
| **Ordering on amend** | Both server and client sort by updatedAt desc, so an amended row rises to the top everywhere. |
| **Empty book** | Generator falls back to Create when nothing is active. |
| **Generator double-start** | Idempotent; second start is a no-op. |
| **Enum serialization** | Enums serialized as strings on both REST and SignalR so client and API agree. |
| **Cross-tab sim state** | Start/Stop broadcasts GeneratorState so the button reflects true state in every tab. |

### 11.5 What a Fuller Pass Would Add

- Integration test driving two SignalR clients to assert broadcast fan-out.
- Load check at the stated ceiling (a few hundred trades, a handful of tabs).
