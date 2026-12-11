# 0009 — Category and bonus prize

- Status: accepted
- Date: 2026-12-11

## Decision
Sunclaim is entered as its own submission in **Apps for Specialized Industries**, with the bonus prize **Best Agents - Rovo/Assignable
agents**.

## Why
- The bonus is defined as: "All Eligible Submissions that's a Forge app including the rovo:agent module, the rovo:agentConnector module,
  or apps with reusable rovo:skill and rovo:action modules that other agents can invoke as tools." Sunclaim ships a `rovo:agent` and four
  reusable `action` modules that other agents can call.
- Solar installation service is a specialised industry: warranty routing depends on component type, brand terms and installation dates.
- The rules allow more than one submission per entrant: "An Entrant may submit more than one Submission, however, each Submission must
  be unique and substantially different". Sunclaim shares no code, name, text or assets with any other submission.
- The entry form allows one bonus choice per submission: "The same Submission can win up to one Grand Prize and one Bonus Prize."

Source for the quoted rules: https://codegeist2026.devpost.com/rules

## Consequences
The agent and actions are core scope, not stretch. If measurement shows work items cannot be assigned to a Forge agent, the agent is
used through Rovo chat on the work item and the product sentence says "ask it about" instead of "assign it"; the bonus choice stays.
