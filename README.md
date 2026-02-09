# Devin's Jira Integration 2.0

A Forge app that bridges Jira tickets to Devin AI sessions. Assign a ticket to "Devin" or add the "Devin-Assigned" label, and the app automatically creates a Devin session, enables bidirectional conversation via Jira comments, and manages the full planning-to-execution workflow.

## How It Works

1. **Trigger**: Assign a Jira ticket to "Devin" or add the "Devin-Assigned" label
2. **Planning Session**: A Devin session is created using the ticket description as the prompt, with the `!Jira-Assigned` playbook
3. **Conversation**: Devin's responses are posted as Jira comments; your replies are forwarded back to Devin
4. **Start Work**: Comment "start work" to begin implementation. Devin will ask for confirmation.
5. **Execution**: Reply "yes" and Devin spins up a new work session
6. **Completion**: When done, Devin posts the session link in the ticket comments

## Project Structure

```
src/
  index.ts                        # Entry point — exports all Forge handlers
  triggers/
    onIssueAssigned.ts             # Handles assignee → "Devin" trigger
    onIssueUpdated.ts              # Handles "Devin-Assigned" label trigger
    onCommentCreated.ts            # Handles comment forwarding + "start work" flow
  scheduled/
    pollSessions.ts                # Polls active Devin sessions for new responses
  services/
    devinApi.ts                    # Devin REST API client wrapper
    jiraApi.ts                     # Jira REST API helpers (comments, issue data)
    sessionStore.ts                # Forge Storage abstraction for session mappings
  utils/
    constants.ts                   # Configuration values, keywords, message templates
    types.ts                       # Shared TypeScript type definitions
```

## Setup

### Prerequisites

- [Atlassian Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)
- Node.js 18+
- A Devin API key ([get one here](https://app.devin.ai/settings))

### Installation

```bash
npm install
```

### Configuration

Set your Devin API key as a Forge environment variable:

```bash
forge variables set DEVIN_API_KEY your_api_key_here
```

### Deploy

```bash
forge deploy
forge install
```

### Development

```bash
forge tunnel    # Run locally with hot reload
forge logs      # View runtime logs
```

## Environment Variables

| Variable | Description |
|---|---|
| `DEVIN_API_KEY` | Your Devin API key for session management |

## Forge Manifest Modules

| Module | Event | Purpose |
|---|---|---|
| `on-issue-assigned` | `avi:jira:assigned:issue` | Detect "Devin" assignee |
| `on-issue-updated` | `avi:jira:updated:issue` | Detect "Devin-Assigned" label |
| `on-comment-created` | `avi:jira:commented:issue` | Forward comments / handle keywords |
| `poll-devin-sessions` | Scheduled (1 min) | Poll Devin for new responses |

## License

MIT
