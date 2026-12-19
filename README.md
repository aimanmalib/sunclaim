<p align="center"><img src="docs/images/logo.svg" width="112" height="112" alt="Sunclaim"></p>

<h1 align="center">Sunclaim</h1>

<p align="center"><img src="https://img.shields.io/badge/Codegeist-2026-181818" alt="Codegeist 2026"> <img src="https://img.shields.io/badge/Atlassian-Forge-ff2f00" alt="Atlassian Forge"> <img src="https://img.shields.io/badge/licence-MIT-181818" alt="Licence: MIT"></p>

<p align="center"><b>Assign a solar fault report to Sunclaim and it works out whose warranty applies.</b> · <i>Tugaskan laporan kerosakan solar kepada Sunclaim, ia menentukan waranti siapa yang terpakai.</i><br>
<a href="https://youtu.be/84P4x8PlpF0"><b>▶︎ video, 103 s</b></a> · <a href="https://sunclaim.sasateguh.com"><b>live site</b></a> · <a href="#run-it">Run it</a> · <a href="#limits">Limits</a> · <a href="README.ms.md">Bahasa Melayu</a><br>
Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>

4 outcomes for every fault report, 1 Forge permission scope (`storage:app`) and 0 calls to any outside service.

<p align="center"><img src="docs/images/jira-panel-agent-session.png" width="640" alt="The Sunclaim panel on a Jira work item, with the agent session below it: outcome Needs information, the reason, and two missing evidence items."></p>

Sunclaim is a Jira app built on Atlassian Forge for **Codegeist 2026** (category: Apps for Specialized Industries; bonus: Best
Agents, Rovo and assignable agents). It is a Rovo agent for solar installers: assign it a fault report in Jira and it works out
whose warranty applies, what evidence is missing, and drafts the claim. A person reviews the draft and sends it. The app never
submits anything on its own.

## The problem

A solar installer's service team gets a fault report: an inverter that trips every afternoon, a panel string producing half of
what it did last year, a battery that will not hold charge. Before anyone books a truck, someone has to answer one question:
who pays for the fix? If the component failed inside its product warranty, the claim goes to the manufacturer. If the fault
comes from the installation itself, such as a loose connector or a cable run the installer chose, the installer's own
workmanship promise covers it. If both periods have passed, the customer pays. And often the honest answer is that nobody can
tell yet, because the serial number, the install date or the photos are missing.

That decision lives in a coordinator's head and in a stack of PDF warranty terms. It gets made again for every ticket, and a
claim sent without the evidence a manufacturer asks for comes back weeks later.

## What Sunclaim does

Sunclaim sits where the fault report already is, on the Jira work item. A coordinator assigns the work item to the Sunclaim
agent, or opens the Sunclaim panel on it. The agent looks up the installation by the serial number in the report, routes the
report to one of four outcomes and lists the evidence still missing:

| Outcome | When |
|---|---|
| Manufacturer claim | the failed component is inside its product warranty and the fault is not from the installation |
| Installer workmanship | the fault comes from the installation and the installer's workmanship period is still running |
| Out of warranty | both periods have ended |
| Needs information | the report does not hold enough to decide, and Sunclaim says what to ask for |

The agent's answer stays private to the person who asked until they press **Draft comment**, so nothing reaches the work item
or the customer without a person choosing to post it.

## How it uses Forge and Rovo

- `rovo:agent` **Sunclaim** with its own prompt (`resources/agent/prompt.md`) and three conversation starters. Assigning a work
  item to it starts an agent session; this was measured on the build site and is written up in `docs/P0.md` section 2.
- `action` **Look up solar installation**: finds an installation by component serial number in Forge storage and returns its
  components and install date, or why it was not found. The same action serves the assigned flow and Rovo chat.
- `jira:issuePanel` in UI Kit, so it follows Jira's own light and dark themes.
- `engine/` is plain TypeScript with no Forge imports. The panel and the agent actions already read their four outcomes from
  it; the routing rules go there too, so the public site can run the same code as the app.
- No `external.fetch`, no `permissions.external`, no language model calls from the app, no agent connector. Data stays in the
  Atlassian site that installed it.

<p align="center"><img src="docs/images/site-holding-page.png" width="720" alt="The Sunclaim site at sunclaim.sasateguh.com before launch: a large headline, a drawing of a solar panel with one cracked cell under a red sun, and the launch date."></p>

## Run it

You need Node 22, an Atlassian account with a Forge developer space, and a Jira Cloud site you administer. Jira Software is
needed for the assignment step (see Limits).

```bash
git clone <this repository> sunclaim && cd sunclaim
npm ci
npx forge login
npx forge register Sunclaim        # writes your own app id into manifest.yml
npx forge deploy -e development
npx forge install -e development --site <your-site>.atlassian.net --product jira
```

Open any work item in a Jira software project and open the Sunclaim panel: a **Sunclaim** button below the work item title,
or, when several apps on the site add a panel, the **View app actions** icon (a grid) next to the title, then **Sunclaim**.
Then set the assignee to **Sunclaim** to start an agent session.

## Tests

```bash
npx tsc --noEmit
npx vitest run
node scripts/semak-i18n.mjs      # English and Malay files carry the same keys
node scripts/semak-manifest.mjs  # manifest checks that run without Forge credentials
node scripts/semak-kiraan.mjs    # test counts quoted in README and docs/SUBMISSION.md match the suite
```

The root suite has 219 tests in 25 files (engine, panel, admin page, agent actions, storage, translations, manifest), all
passing, with no skipped or focused tests. `node scripts/semak-kiraan.mjs` fails when this sentence or the count in
`docs/SUBMISSION.md` falls behind the suite. The routing rules land with one unit test per rule.

`scripts/gerbang-ujian.sh` runs all of the above plus the site's unit tests, its production build and its browser tests in
WebKit and Chromium. Measurements taken on the build site, with the commands used and what came back, are in `docs/P0.md`.

## Where the judging criteria are answered

| Criterion | Where to look |
|---|---|
| Technological Implementation | `engine/`, `src/actions.ts`, `manifest.yml`, `docs/P0.md` |
| Design | the panel in Jira (screenshot above), `site/` and `site/DESIGN.md` |
| Potential Impact | "The problem" above; the README states no impact figure without a source |
| Innovation/Idea | an assignable Rovo agent that routes a ticket to the party who pays, with no outside service |
| Presentation | the demo video and the site, linked from the submission |

## Limits

- Sunclaim drafts the claim; a person sends it. It never contacts a manufacturer or a customer.
- Brands, models, installations and warranty terms in the demo are fictional sample terms. They are not any real manufacturer's
  terms, and Sunclaim gives no advice on any real warranty.
- Assigning a work item to the agent works in Jira software projects. On service-desk work items the agent is not offered as an
  assignee; ask it in Rovo chat instead. Measured requests and responses: [docs/bukti/s1-tugasan/rest.md](docs/bukti/s1-tugasan/rest.md).
- Sunclaim does not look at photos. It checks whether the evidence a claim needs is attached or described.
- Status on 16 December 2026: the app is registered, deployed and installed on the build site; the panel, the agent and the
  installation lookup run there. The routing rules, the warranty terms settings page and the claim draft are being built in
  `engine/` and `src/`. Until they land, the agent can only answer Needs information.
- The public site shows a holding page until Tuesday 22 December 2026, 04:00 GMT+8.

## Decisions

Design decisions, each with its rollback, are recorded in `docs/decisions/`.

## Licence

MIT, see [LICENSE](LICENSE). The site in `site/` lists its own third-party code in `site/THIRD_PARTY.md`.

## Work with Sasa Teguh

I built this project. I run [Sasa Teguh](https://sasateguh.com), a studio in Malaysia that builds websites found on Google and in AI answers, and sets up systems like this one for businesses.

[Book a call](https://sasateguh.com/book) · hello@sasateguh.com · [More from Sasa Teguh](https://github.com/sasateguh)
