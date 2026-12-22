# Sunclaim: Codegeist 2026 submission text

Source text for the Devpost form, one section per field, in English. Numbers come from the app and its repository
(tests counted with `npx vitest run`, scopes and modules from `manifest.yml`, measurements in `docs/P0.md` and
`docs/bukti/`).

## Project name

Sunclaim: warranty claim agent for solar installers

## Elevator pitch

Sunclaim reads a solar fault report in Jira, works out whose warranty applies (manufacturer, installer or none), lists the evidence still missing and drafts the claim for a person to send.

## About the project

### Inspiration

I build the shop software for a solar retailer in Malaysia. A solar installer's service desk gets a fault report: an inverter that trips, a cracked panel, a battery that will not charge. Before anyone drives out, somebody has to work out who pays. The panel, the inverter and the battery each carry the manufacturer's product warranty, each with its own length. The installation work is covered by the installer's own workmanship warranty. The answer depends on which part failed, when it was installed and what the terms say. That lookup is manual work: the serial number, the install date, the right warranty document.

Getting it wrong costs in both directions. A claim sent to a manufacturer for a fault the installer caused is refused, because product warranties exclude improper installation. A repair done for free under workmanship when the product maker should have paid is money the installer never sees again.

### What it does

Sunclaim does the lookup on the Jira work item. It reads the report, finds the installation and its parts, compares the dates with the warranty terms the team keeps in the app, and gives one of four answers: Manufacturer claim, Installer workmanship, Out of warranty or Needs information. It lists the evidence still missing and drafts the claim pack. A person reviews the draft and sends it. Sunclaim never submits anything.

In practice:

- **The work item panel.** The Sunclaim panel shows the decision, the reasons with each warranty end date, and the evidence still missing. When a report names several parts and the cause is not clear, Sunclaim does not guess: it answers Needs information and asks whether the fault is in the product or in the installation. Pick the cause and the decision changes on the spot. Tick evidence as it arrives and the missing list shrinks.
- **The claim pack.** Draft claim pack writes a draft addressed to the right party (the manufacturer, or the installer's own team) with the installation, component, dates and evidence list filled in. It opens in an editable dialog. There is no send button.
- **The admin page.** The team keeps its installation register (site, components, brand, model, serial number, install date) and its warranty terms (years per component type and brand, the evidence each claim needs, and the workmanship period) on a Jira admin page, so a new manufacturer document means a form edit, not a code change.
- **The Rovo agent.** The Sunclaim agent answers "whose warranty covers this?", "what is missing before we can claim?" and "look up this serial number" in Rovo chat, and a fault report can be assigned to it (below).
- **One-click sample.** A Sample data tab on the admin page loads 6 fictional installations and 5 fault reports covering all four answers, and removes them again with one dialog that lists what will be deleted.

Everything is in English and Malay, following the Jira user's language.

### How we built it

Sunclaim is a Forge app on Jira with UI Kit and a Rovo agent.

- **The routing engine** is plain TypeScript with no Forge imports. It checks a report in a fixed order (serial number, register entry, report date, warranty start) and then applies one decision table over fault cause, product warranty and workmanship warranty. The same report and terms always give the same answer, and the decision table in the repository is generated from that code.
- **The overlap rule** is the core of the product. An installation fault goes to the installer even while the product warranty is still running, because product warranties exclude improper installation. When the workmanship period has also ended, the answer is Out of warranty, and the reasons say both dates. A product fault never moves to the installer.
- **Dates** are whole calendar months, counted in the installer's time zone from config. A replaced component's own install date wins over the installation date.
- **Storage** is the Forge Key-Value Store: installations, terms, and the answers per work item.
- **The panel** (`jira:issuePanel`) reads the work item through the Jira REST API as the current user, so Jira permissions apply.
- **The admin page** (`jira:adminPage`) edits the register and the terms, with validation on every field.
- **The agent** (`rovo:agent`) has five actions that call the same function as the panel, so the chat and the panel always agree.
- **No outbound network.** The app's scopes are `storage:app`, `read:jira-work` and `write:jira-work`. There is no `external.fetch`, no egress permission and no model call: the language understanding comes from the site's own Rovo agent, and every decision comes from the engine.

The repository has 242 automated tests, 82 of them on the engine, the report reader and the claim pack. Every routing rule has a test.

### Challenges we ran into

- **Three possible payers in one report.** A drop in output can be a panel, an inverter or the roof wiring. Guessing would send some claims to the wrong party, so the engine asks for the cause whenever the answer depends on it.
- **Can a work item be assigned to a Forge agent?** The manifest reference only describes assignment for agent connectors, so we measured it on a real site: yes on software project work items, not on service desk ones.
- **Sample data that cleans up after itself.** Removing it has to cover the case where Jira refuses to delete a work item, so the tab records what it created and names anything it could not remove.

### Accomplishments that we're proud of

- The five sample reports give four different answers, the same in the panel and in the agent.
- A panel still under its product warranty, a mounting clamp that worked loose, a workmanship period that ended: Sunclaim answers Out of warranty and shows both dates, instead of a claim the manufacturer would refuse.

### What we learned

- Warranty routing is a small decision table once the order of checks is fixed. The hard part was deciding when not to answer.
- A deterministic engine under a chat agent is a good split: the agent talks, the engine answers the money question and can be tested.

### What's next for Sunclaim

- Import the installation register from a spreadsheet.
- Warranty terms per product model.
- A service request form that collects the serial number and photos at the start.

### Limits

- Sunclaim drafts the claim; a person sends it. It never contacts a manufacturer or a customer.
- Sample installations, brands and warranty terms are fictional ("sample terms"); a real team enters its own.
- It does not look at photos. Evidence is a checklist the team ticks.
- Assigning a work item to the agent works on Jira software projects. Elsewhere, use the panel or Rovo chat.

### Best Agents - Rovo/Assignable agents

Sunclaim ships a `rovo:agent` and five reusable `action` modules, and its fault reports can be assigned to the agent.

The agent is assignable. On a Jira software project, a service coordinator assigns the fault report to Sunclaim. The agent looks up the installation, routes the claim, lists the missing evidence and drafts the claim pack. When the person confirms, it comments the decision on the work item and assigns it back to the reporter. Until then the agent's reply is marked «Only visible to you» with a Draft comment button, and a «yes» opens Rovo's «Please review» card for the write. We measured this on a real site before building on it: assigning a work item started an agent session that called the app's action with the work item key.

The actions are reusable tools. `lookup-installation`, `route-claim`, `list-missing-evidence` and `draft-claim-pack` take a work item key or plain facts (serial number, report date, cause) and return structured results: the decision, the reasons, the warranty windows, the required and missing evidence, the draft subject and body. Any other agent on the site can call them. `record-decision` is the only write; it uses `actionVerb: UPDATE` and a required `confirmed` input, so nothing changes without a yes.

The agent never decides by itself. Every answer comes from the same deterministic engine as the Jira panel, so a wrong value in chat can only lead to Needs information, never to a claim. There are no model calls in the app and no outbound network.

### For judges: criteria and evidence

- **Technological Implementation:** the decision table generated from the engine, https://github.com/aimanmalib/sunclaim/blob/main/docs/ROUTING.md and runs on real Jira sites, https://github.com/aimanmalib/sunclaim/blob/main/docs/TEST-RESULTS.md
- **Design:** gallery images 1 and 5: the decision and its dates first, then an editable draft with no send button.
- **Potential Impact:** the overlap rule in gallery image 4, with the warranty sources it rests on: https://github.com/aimanmalib/sunclaim/blob/main/docs/SOURCES.md
- **Innovation/Idea:** gallery image 8, a fault report assigned to the agent, measured on a real site first: https://github.com/aimanmalib/sunclaim/blob/main/docs/bukti/s1-tugasan/rest.md
- **Presentation:** the demo video, https://sunclaim.sasateguh.com and the judge guide, https://github.com/aimanmalib/sunclaim/blob/main/docs/JUDGES.md

## Built with

atlassian-forge, jira, rovo, ui-kit, typescript

## Video demo link

https://youtu.be/RM-FRywo0pQ (1 min 43 s, English captions)

## Try it out

- Site: https://sunclaim.sasateguh.com
- Try the decision in your browser (no sign-in): https://sunclaim.sasateguh.com/try
- Judge guide: https://sunclaim.sasateguh.com/judges

## Submitter

- Submitter type: Individual
- Country: Malaysia
- Canada: N/A
- Organization: N/A
- New or existing project: New

## Image gallery

Each line: the file, then its caption. Captures of the production app, padded to 3:2 by `scripts/jana-galeri.py`; brands and serials are fictional sample data.

1. `docs/gallery/01-manufacturer-claim.png` Manufacturer claim on a battery fault: claim it from Vantrel. Product warranty until 2034-09-19, and the evidence the claim needs.
2. `docs/gallery/02-needs-information.png` A panel fault with no known cause: Needs information. Sunclaim asks whether the product or the installation failed.
3. `docs/gallery/03-product-fault-chosen.png` The same report after the technician picks Product fault: a manufacturer claim against the panel maker, covered until 2035-04-11.
4. `docs/gallery/04-out-of-warranty.png` Out of warranty: the installation work failed after the 60-month workmanship warranty ended on 2025-11-29.
5. `docs/gallery/05-claim-pack-draft.png` The claim pack: subject and message addressed to the manufacturer, editable, with no send button.
6. `docs/gallery/06-admin-terms.png` The admin page: the workmanship period and the evidence a workmanship claim needs are a form, not code.
7. `docs/gallery/07-rovo-chat.png` Rovo chat, asked about the battery fault from another work item: the same manufacturer claim, end dates and missing evidence.
8. `docs/gallery/08-agent-assigned.png` A fault report assigned to the Sunclaim agent: Installer workmanship, the reasons, and a question before it records anything.

## Start date

- Start date: 11 December 2026
- New or existing project: New

## Installation link

https://developer.atlassian.com/console/install/c9c17051-63c0-47b9-90cf-adeeb4aa2273?signature=AYABeIcMuJ9nm6MTd5DCBfwOYO0AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBUv7C5lTxxQ%2B%2B8ojJdh0azQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHeYgt6uQO3Mu3QXSQIBEIA7lh1aQGhYK3yAp6mistVdrad1b8kCQ0rmoTgQYf9saGAY7Z1sj8JiNCzDsof0iclj7jy7Ss2hKcfsNpgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEHzcHs7LlPoVD0jwyseVWJAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMT%2BPxz6pcSArw6mE7AgEQgDupgr4T%2Fs9SK7TnOKF9cqLG8nwU3AtSzykkZDeHJMooKrkZQXzyvURrrp%2FbWMYErw7IrMB2vub6zVxGOAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdVtdmMO7478FpM7QMl5lfYAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAydfRA6Tn%2Be29U%2BEdYCARCAOyhSfk%2BmOsO9vC%2FNiZD7aMlYU66Q83BVJBP1eU1Kn7QoaVi9ALjgeJpdHHR1%2BzGsyYNkz71V5xysShSmAgAAAAAMAAAQAAAAAAAAAAAAAAAAAKdblu0hTiYgBuyzAsSBGwj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIf%2FRug%2F16PwQEY%2BvFiPvwtppa0jI0pECSpDwgQVhVddV53P3TtOc%2FAgEDVbGWIfKEqWzb%2Fjy1%2FwNECOnFNVDcQ4CE%3D&product=jira

## Testing instructions

Site requirement: Jira; Rovo optional for the agent steps. About 10 minutes.

1. Install: open the installation link and choose your Jira site. Accept app storage and read and write access to work items. Sunclaim makes no calls outside your Atlassian site.
2. Load the sample: as a Jira admin, open Settings, Apps, Sunclaim, then the Sample data tab. Choose a project you can create work items in and press Load sample. Sunclaim selects a software project first; step 4 needs one. It registers 6 fictional installations and creates 5 fault reports, and lists their keys.
3. Check the decisions: open each sample work item and open the Sunclaim panel. Jira shows it in one of two places: a Sunclaim button below the work item title, or, when several apps on the site add a panel, the View app actions icon (a grid) next to the title, then Sunclaim in its menu. Once opened, the panel stays on that work item. R1 gives Manufacturer claim, R2 Installer workmanship, R3 Out of warranty, R4 Needs information, R5 Out of warranty. On R4, choose a cause: product gives a manufacturer claim against the panel maker, installation gives installer workmanship. On R1, tick evidence and press Draft claim pack; the draft is editable and there is no send button.
Optional, 5 minutes: try your own installation. On the Installations tab, register one inverter, brand Quillox, serial JUDGE-INV-7731, installed two years ago. Create a work item whose description says "Serial number: JUDGE-INV-7731" and "Suspected cause: product defect"; the panel gives Manufacturer claim. Edit the install date to 15 years ago and reload: Out of warranty. Then delete the work item and remove the installation.
4. Ask the agent (needs Rovo): in Rovo chat choose the Sunclaim agent and ask "Whose warranty covers <R1 key>?", "What evidence is missing before we can claim <R4 key>?" and "Look up the installation for serial number QX-50-0007." The answers match the panel.
5. Remove the sample: on the Sample data tab press Remove sample. One dialog lists exactly what will be deleted.

Sample installations, brands and warranty terms are fictional ("sample terms").

## App ID

c9c17051-63c0-47b9-90cf-adeeb4aa2273

## Main technology requirement

- **Atlassian Forge:** the whole app runs on Forge. Functions for the panel, admin page and five Rovo actions; UI Kit for the panel and admin page; the Forge Key-Value Store for installations, terms and saved answers. No outbound network.
- **Jira:** a work item panel that reads the fault report through the Jira REST API as the current user, an admin page for the register and warranty terms, and the sample tab that creates and deletes work items. The write action comments the decision on the work item and assigns it back to the reporter, only after a person confirms it in Rovo's review card.
- **Rovo:** the Sunclaim agent (`rovo:agent`) and five actions (`action`) that other agents can call: four that read and one that writes after confirmation. A fault report can be assigned to the agent.

## Category and bonus prize

- Category: Apps for Specialized Industries
- Bonus prize: Best Agents - Rovo/Assignable agents

## Why this track

I build the shop software for a solar retailer in Malaysia. When a home system fails, someone has to work out whether the panel, inverter or battery maker covers it, or the installer's own workmanship promise does, and then collect the proof. Sunclaim prepares that decision on the work item.

## Bonus prize write-up

Sunclaim ships a `rovo:agent` and five reusable `action` modules, and its fault reports can be assigned to the agent.

The agent is assignable. On a Jira software project, a service coordinator assigns the fault report to Sunclaim. The agent looks up the installation, routes the claim, lists the missing evidence and drafts the claim pack. When the person confirms, it comments the decision on the work item and assigns it back to the reporter. Until then the agent's reply is marked «Only visible to you» with a Draft comment button, and a «yes» opens Rovo's «Please review» card for the write. We measured this on a real site before building on it: assigning a work item started an agent session that called the app's action with the work item key.

The actions are reusable tools. `lookup-installation`, `route-claim`, `list-missing-evidence` and `draft-claim-pack` take a work item key or plain facts (serial number, report date, cause) and return structured results: the decision, the reasons, the warranty windows, the required and missing evidence, the draft subject and body. Any other agent on the site can call them. `record-decision` is the only write; it uses `actionVerb: UPDATE` and a required `confirmed` input, so nothing changes without a yes.

The agent never decides by itself. Every answer comes from the same deterministic engine as the Jira panel, so a wrong value in chat can only lead to Needs information, never to a claim. There are no model calls in the app and no outbound network.

## Forge experience

What went smoothly: registering, deploying and installing from the CLI took minutes, and UI Kit gave us a panel and an admin page that look like the rest of Jira without any styling work. The Key-Value Store was enough for the register; we did not need custom entities.

What was hard: the first deploy failed because our `tsconfig.json` had `noEmit` and the bundler emitted nothing; separate settings for type checks and for the build fixed it. `forge lint` needs a login, so in CI we added our own offline manifest check. Adding a write scope needed a major version and an upgrade on the site. Agents built with code have no Surfaces page in Rovo Studio, and whether a work item could be assigned to a Forge agent was not documented, so we measured it.

One suggestion: document assignment of work items to Forge `rovo:agent` modules (which project types, what the agent session receives), and whether Rovo asks for confirmation before an `UPDATE` action.

## Survey

- Experience with Forge: A lot
- Likely to build on Forge again: Likely

## Eligibility checkboxes

Tick all four. The entrant is one person who lives in Malaysia; the Official Rules do not exclude Malaysia. The fourth box is on the last page before Submit.

- [x] Age: the entrant has reached the age of majority where they live.
- [x] Jurisdiction: the entrant lives in a place that may take part.
- [x] Not connected to the organisers: the entrant does not work for, represent or act for the sponsor, the administrator or their affiliates.
- [x] Rules: the entrant has read and accepts the Official Rules and the Devpost Terms of Service.

## Which AI tools have you leveraged while working on this project?

Claude Code for coding help. ElevenLabs for the voice-over.
