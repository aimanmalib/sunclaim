<p align="center"><img src="docs/images/logo.svg" width="112" height="112" alt="Sunclaim"></p>

<h1 align="center">Sunclaim</h1>

<p align="center"><img src="https://img.shields.io/badge/Codegeist-2026-181818" alt="Codegeist 2026"> <img src="https://img.shields.io/badge/Atlassian-Forge-ff2f00" alt="Atlassian Forge"> <img src="https://img.shields.io/badge/licence-MIT-181818" alt="Licence: MIT"></p>

<p align="center"><b>Assign a solar fault report to Sunclaim and it works out whose warranty applies.</b> · <i>Tugaskan laporan kerosakan solar kepada Sunclaim, ia menentukan waranti siapa yang terpakai.</i><br>
<a href="https://youtu.be/84P4x8PlpF0"><b>▶︎ video, 103 s</b></a> · <a href="https://sunclaim.sasateguh.com"><b>live site</b></a> · <a href="#judging-quick-start">Judging quick start</a> · <a href="docs/JUDGES.md">Testing guide</a> · <a href="#limits">Limits</a> · <a href="README.ms.md">Bahasa Melayu</a><br>
Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>

4 outcomes for every fault report, 5 agent actions, 3 Forge scopes and 0 calls to any outside service.

<p align="center"><img src="docs/images/jira-panel-manufacturer-claim.png" width="640" alt="The Sunclaim panel on a Jira work item in production: outcome Manufacturer claim, the serial number, component, install date, both warranty end dates, the reasons, and four evidence items to tick."></p>

Sunclaim is a Jira app built on Atlassian Forge for **Codegeist 2026** (category: Apps for Specialized Industries; bonus: Best
Agents, Rovo and assignable agents). It is a Rovo agent for solar installers: assign it a fault report in Jira and it works out
whose warranty applies, what evidence is missing, and drafts the claim. A person reviews the draft and sends it. The app never
submits anything on its own.

## Judging quick start

About 10 minutes on your own Jira site. The full guide with expected results is [`docs/JUDGES.md`](docs/JUDGES.md).

1. **Install** from the installation link in the submission's testing instructions. Sunclaim asks for app storage and read
   and write access to work items, and makes no calls outside your Atlassian site.
2. **Load the sample:** Settings → Apps → Sunclaim → **Sample data** → **Load sample**. It creates 5 fictional fault reports
   (R1 to R5) in a software project and lists their keys.
3. **Open each report** and the Sunclaim panel (a **Sunclaim** button below the title, or **View app actions** → **Sunclaim**).
   R1 gives Manufacturer claim, R2 Installer workmanship, R3 and R5 Out of warranty, R4 Needs information. On R4, choose a
   cause and the decision changes. On R1, press **Draft claim pack**.
4. **Ask the agent** (needs Rovo): in Rovo chat ask Sunclaim "Whose warranty covers R1?", or assign R2 to **Sunclaim** in a
   software project and read its answer under **Agent sessions**.
5. **Remove the sample** from the same tab when you are done.

The same steps were run on a second site from the production install link: 5 of 5 decisions matched the guide
([docs/TEST-RESULTS.md](docs/TEST-RESULTS.md)).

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

Sunclaim sits where the fault report already is, on the Jira work item. It finds the installation by the serial number in the
report, compares the dates with the warranty terms the team keeps in the app, and gives one of four outcomes with its reasons
and each warranty end date:

| Outcome | When |
|---|---|
| Manufacturer claim | the failed component is inside its product warranty and the fault is not from the installation |
| Installer workmanship | the fault comes from the installation and the installer's workmanship period is still running |
| Out of warranty | both periods have ended, or the installation fault falls outside the workmanship period |
| Needs information | the report does not hold enough to decide, and Sunclaim says what to ask for |

- **The panel** shows the outcome, the reasons and the evidence still missing. When the cause is unclear, Sunclaim does not
  guess: it asks whether the fault is in the product or in the installation. Tick evidence as it arrives and the list shrinks.
- **The claim pack** is a draft addressed to the right party, with the installation, component, dates and evidence filled
  in. It opens in an editable dialog with a **Copy** button. There is no send button.
- **The admin page** holds the installation register and the warranty terms (years per component type and brand, the
  evidence each claim needs, the workmanship period). A new manufacturer document means a form edit, not a code change.
- **The agent** answers in Rovo chat or when a work item is assigned to it. Its answer stays private to the person who asked
  until they press **Draft comment** or confirm the write.

<p align="center"><img src="docs/images/jira-agent-assigned.png" width="640" alt="A Jira work item assigned to the Sunclaim agent in production: the Agent sessions section shows Installer workmanship, three reasons with dates, three missing evidence items, and the question whether to record the decision, marked Only visible to you."></p>

## How it uses Forge and Rovo

- `rovo:agent` **Sunclaim** with its own prompt (`resources/agent/prompt.md`) and conversation starters. Assigning a work
  item to it starts an agent session; this was measured on the build site before building on it (`docs/P0.md` section 2).
- Five `action` modules. Four read: `lookup-installation`, `route-claim`, `list-missing-evidence` and `draft-claim-pack`.
  They call the same functions as the panel, so the chat and the panel always agree. One writes: `record-decision` uses
  `actionVerb: UPDATE` and a required `confirmed` input that the agent sets only after the person says yes.
- `jira:issuePanel` and `jira:adminPage` in UI Kit, so they follow Jira's own light and dark themes.
- `engine/` is plain TypeScript with no Forge imports: the routing rules, the warranty date arithmetic and the evidence
  lists. Every routing rule has a unit test; `docs/ROUTING.md` is generated from the code and the default terms.
- Scopes are `storage:app`, `read:jira-work` and `write:jira-work`. No `external.fetch`, no `permissions.external`, no
  language model calls from the app, no agent connector. Data stays in the Atlassian site that installed it.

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

The root suite has 226 tests in 28 files (engine, panel, admin page, agent actions, storage, translations, manifest, public repository text), all
passing, with no skipped or focused tests. `node scripts/semak-kiraan.mjs` fails when this sentence or the count in
`docs/SUBMISSION.md` falls behind the suite. Every routing rule has its own unit test.

`scripts/gerbang-ujian.sh` runs all of the above plus the site's unit tests, its production build and its browser tests in
WebKit and Chromium. Measurements taken on the build site, with the commands used and what came back, are in `docs/P0.md`.

## Where the judging criteria are answered

| Criterion | Where to look |
|---|---|
| Technological Implementation | `engine/`, `src/actions.ts`, `manifest.yml`, `docs/P0.md`, `docs/TEST-RESULTS.md` |
| Design | the panel and the agent session above, `site/` and `site/DESIGN.md` |
| Potential Impact | "The problem" above; the README states no impact figure without a source |
| Innovation/Idea | an assignable Rovo agent that routes a ticket to the party who pays, with no outside service |
| Presentation | the demo video, the site and [`docs/JUDGES.md`](docs/JUDGES.md) |

## Limits

- Sunclaim drafts the claim; a person sends it. It never contacts a manufacturer or a customer.
- Brands, models, installations and warranty terms in the demo are fictional sample terms. They are not any real manufacturer's
  terms, and Sunclaim gives no advice on any real warranty.
- Assigning a work item to the agent works in Jira software projects. On service-desk work items the agent is not offered as an
  assignee; ask it in Rovo chat instead. Measured requests and responses: [docs/bukti/s1-tugasan/rest.md](docs/bukti/s1-tugasan/rest.md).
- The agent does not post to the work item by itself: Rovo marks its answer «Only visible to you» until a person presses
  **Draft comment** or confirms the write ([ADR 0022](docs/decisions/0022-agent-write-needs-a-person-step.md)).
- Sunclaim does not look at photos. It checks whether the evidence a claim needs is attached or described.
- The installation register is entered on the admin page; there is no spreadsheet import yet.
- The public site shows a holding page until Tuesday 22 December 2026, 04:00 GMT+8.

## Decisions

Design decisions, each with its rollback, are recorded in `docs/decisions/`.

## Licence and third-party code

MIT, see [LICENSE](LICENSE). The app uses Atlassian's Forge packages and the libraries listed in `package.json`; the site in
`site/` lists its own third-party code in `site/THIRD_PARTY.md`.

## Work with Sasa Teguh

I built this project. I run [Sasa Teguh](https://sasateguh.com), a studio in Malaysia that builds websites found on Google and in AI answers, and sets up systems like this one for businesses.

[Book a call](https://sasateguh.com/book) · hello@sasateguh.com · [More from Sasa Teguh](https://github.com/sasateguh)
