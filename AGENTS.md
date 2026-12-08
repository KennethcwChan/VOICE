# AGENTS.md: VOICE 2.0 dashboard wireframe

Standing brief for any AI agent working in this repository. Read this first, then open the `docs/` file that matches the request. Keep answers short and factual.

## 1. What this project is

- **Owner:** Kenneth Chan, Project Manager (IT), Manulife, Hong Kong. He works on CAR (the customer data foundation) and VOICE (the insight and action layer on top of it).
- **This repo:** the **VOICE 2.0 dashboard wireframe**. A clickable HTML concept for the **Japan pilot**, built on **illustrative data**. It is a design reference for XD, the Global team and the Power BI developers. It is not a production dashboard.
- **Pages:** Welcome, Dashboard (four role views), Deep Dive, Action IQ, Customer Journeys, Policy & Portfolio, Leaderboard.
- **Why it exists:** to settle what the production dashboard should show, how each number is defined, and how the pages link, before anything is built in Power BI.

## 2. Read order

| When | Read |
|---|---|
| Always, once | this file, then `docs/01-context.md` |
| Any visual or wording change | `docs/02-design-system.md` |
| Anything with a number, label or definition | `docs/03-metrics-and-definitions.md` |
| Changing or adding to a page | `docs/04-pages.md` |
| Moving code, adding a link, adding a page | `docs/05-architecture-and-contracts.md` |
| "Why is it like this?" or "what is still open?" | `docs/06-decisions-and-open-items.md` |
| Before saying "done" | `docs/07-testing-playbook.md` |

If the docs and the code disagree, **the code is the truth for what exists today and the docs are the truth for what was agreed**. Say which differs, fix the code only if asked, and correct the doc if it is simply out of date.

## 3. Rules that always apply

1. **Do exactly what was asked, no more.** No unrequested features, sections, pages or copy. If the request looks mistaken or there is a better path, say so in one sentence, then do what was asked.
2. **One component at a time.** Edit only the files of the page being changed. If a change touches shared styles, shared data or `page-bridge.js` / `shell.js`, list every page it can affect and test those too.
3. **Never overwrite a released file.** Releases get a new version number. Work in commits and branches. Do not delete or rename existing files unless asked.
4. **Placeholder data stays labelled "illustrative".** Real figures appear only where the source is known (see `docs/03`). Never present a placeholder as a measurement.
5. **Never invent a definition.** If a metric, rule or threshold is not in `docs/03`, write "To agree", add it to `docs/06` open items, and ask Kenneth.
6. **Numbers must tie.** Totals equal the sum of their parts, percentages add to 100, a headline equals the table beneath it. Check this before reporting.
7. **Test before saying done.** Follow `docs/07`. If something could not be run, say so plainly. Never claim a test passed that did not run.
8. **Do not commit, push or tag unless asked.** Suggest a commit message instead. Never touch `.git`.
9. **Respect governance guardrails** on the Product page (section 6 below). They are design decisions, not suggestions.
10. **Keep behaviour that already works.** Preserve settled parts of a page when editing another part.

## 4. Facts that must not be got wrong

- **Topic-level tNPS is never shown.** Topics use **Impact on tNPS** (survey only). **Impact on NSS** was removed from topic views at this stage.
- **NSS** = % positive minus % negative comments, -100 to +100. Described to CX teams as "NPS for what customers say". **tNPS** = % promoters (9-10) minus % detractors (0-6), survey only.
- **Default NSS threshold is 0.** A signal is negative below 0 and positive above 0. A "margin" slider ignores small scores. Judging a signal needs **30 or more mentions**.
- **Topic levels:** Level 1 and Level 2 are topics. Level 2 topics are the dots on the Deep Dive quadrant map. **Level 3 is the irritant**, the lowest unit, where owners and actions sit. How irritants map to Level 2 topics is an **open decision for Kenneth and Benita**.
- **Signal tiles:** if **All Signals** is selected, every tile is green with a tick. If not, only the selected signals are green. Role views, Customer Journeys, Product and Leaderboard show **fixed** tiles, shaded differently so they read as not selectable.
- **Dashboard personalization:** the Leadership view always keeps sections 3 (customer friction) and 4 (focus) visible, along with Better 100, regardless of selected section interests. The Customer Experience view always keeps its four core sections visible regardless of selected interests. The adjacent Leadership Areas to watch & opportunities card is included with the Actions interest and is otherwise shown for Customer or Operations interests. If a saved interest hides that card, Better 100 uses the full available width.
- **Survey-only visuals** (touchpoint cards, tNPS over time) appear only when **Survey is the only signal selected**.
- **One signal selected** always shows the Top Topics list and Selected topic box, never the cross-signal quadrant map.
- **Wording:** "Areas to watch", not "risks", on the Leadership view. A **dotted border** means a proposal that is not confirmed.
- **Source of the real figures:** Better 100 totals (444 identified, 139 completed) come from the 9 October programme commentary. In-progress, not-started and health splits are placeholders.

## 5. Workflow for every request

1. Restate the request in one line and name the component(s) it touches.
2. Find the files using `docs/04` and `docs/05`. Read them before editing.
3. Make the smallest change that meets the request.
4. Run the checks in `docs/07` (`python tools/check_repo.py`, then the smoke test for every affected page).
5. Reply with: **what changed** (first sentence), **files touched**, **how it was verified**, and **to confirm** (assumptions, anything unconfirmed). Offer at most one follow-up.
6. If a definition, rule or page behaviour changed, update the matching `docs/` file and add a line to `docs/06`.

## 6. Product-page guardrails (applied)

- Systemic patterns only. **No individual agent or agency scoring.** Groups under **30 linkable policies** are suppressed.
- Customers in a sensitive moment (open claim, unresolved complaint) are **held back**, never shown as sales leads.
- A trigger starts **a conversation or a service fix, never a sale.** An enquiry is not purchase intent.
- Health information is never used to target a customer. Consent and contact rules are pending with Compliance and Legal.
- Friction-adjusted APE, quality leakage and the persistency gap are **proposals** until Distribution, Actuarial and Finance, Compliance and CX agree them.

## 7. Writing and design preferences (Kenneth's)

- Short, direct, non-fluffy business writing. Translate technical ideas into business language. Audience is often senior (COO, CMO, leadership, XD, market teams).
- **Key takeaway directly beneath the title** of a page or slide, not at the bottom. MECE structure, action titles, consistent naming and capitalisation, consistent ordering.
- **Manulife JH Sans** for all fonts (fallbacks in `docs/02`).
- He iterates fast and expects aggressive revision. When the best option is unclear, give two or three strong options and a recommendation.
- He will often paste a screenshot or feedback from Benita, Ting, Liz or the XD team. Apply it literally, then say what you assumed.
- Do not pad. Do not add disclaimers beyond what protects him from a wrong decision.

## 8. When unsure

Ask one concise question only if two readings would produce materially different work. Otherwise choose the more conservative reading, state it in one line, and proceed.
