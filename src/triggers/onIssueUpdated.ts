import { DEVIN_LABEL, MESSAGES } from "../utils/constants";
import type { JiraIssueEvent } from "../utils/types";
import * as devinApi from "../services/devinApi";
import * as jiraApi from "../services/jiraApi";
import * as sessionStore from "../services/sessionStore";

export async function handler(event: JiraIssueEvent): Promise<void> {
  const issueKey = event.issue.key;
  const issueId = event.issue.id;

  const labelChange = event.changelog?.items.find(
    (item) => item.field === "labels"
  );
  if (!labelChange) return;

  const previousLabels = (labelChange.fromString ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const currentLabels = (labelChange.toString ?? "")
    .split(/\s+/)
    .filter(Boolean);

  const labelAdded = currentLabels.some(
    (l) =>
      l.toLowerCase() === DEVIN_LABEL.toLowerCase() &&
      !previousLabels.some(
        (p) => p.toLowerCase() === DEVIN_LABEL.toLowerCase()
      )
  );

  if (!labelAdded) return;

  const existing = await sessionStore.getSession(issueKey);
  if (existing) {
    console.log(`Session already exists for ${issueKey}, skipping`);
    await jiraApi.addComment(issueKey, MESSAGES.ALREADY_TRACKED);
    return;
  }

  await createPlanningSession(issueKey, issueId);
}

async function createPlanningSession(
  issueKey: string,
  issueId: string
): Promise<void> {
  const description = await jiraApi.getIssueDescription(issueKey);
  const playbookId = await devinApi.findPlaybookByMacro();

  const session = await devinApi.createSession(description, playbookId);

  await sessionStore.saveSession({
    issueKey,
    issueId,
    sessionId: session.session_id,
    sessionUrl: session.url,
    phase: "planning",
    createdAt: new Date().toISOString(),
  });

  await jiraApi.addComment(
    issueKey,
    `${MESSAGES.SESSION_CREATED}${session.url}`
  );

  console.log(
    `Created Devin session ${session.session_id} for issue ${issueKey}`
  );
}
