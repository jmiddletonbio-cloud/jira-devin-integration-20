import { KEYWORDS, MESSAGES } from "../utils/constants";
import type { JiraCommentEvent } from "../utils/types";
import * as devinApi from "../services/devinApi";
import * as jiraApi from "../services/jiraApi";
import * as sessionStore from "../services/sessionStore";

export async function handler(event: JiraCommentEvent): Promise<void> {
  const issueKey = event.issue.key;
  const comment = event.comment;

  const commentText = extractCommentText(comment.body);
  if (!commentText) return;

  if (jiraApi.isCommentFromBot(commentText)) return;

  const session = await sessionStore.getSession(issueKey);
  if (!session) return;

  const normalizedText = commentText.trim().toLowerCase();

  if (
    normalizedText === KEYWORDS.START_WORK &&
    session.phase === "planning"
  ) {
    await handleStartWorkRequest(issueKey);
    return;
  }

  if (
    normalizedText === KEYWORDS.CONFIRM_YES &&
    session.phase === "awaiting_start_yes"
  ) {
    await handleStartWorkConfirmation(issueKey, session.issueId);
    return;
  }

  await forwardCommentToDevin(issueKey, session.sessionId, commentText);
}

async function handleStartWorkRequest(issueKey: string): Promise<void> {
  await sessionStore.updateSessionPhase(issueKey, "awaiting_start_yes");
  await jiraApi.addComment(issueKey, MESSAGES.START_WORK_CONFIRMATION);
  console.log(`Start work requested for ${issueKey}, awaiting confirmation`);
}

async function handleStartWorkConfirmation(
  issueKey: string,
  _issueId: string
): Promise<void> {
  const description = await jiraApi.getIssueDescription(issueKey);
  const playbookId = await devinApi.findPlaybookByMacro();

  const workPrompt = `This is a WORK session. The user has confirmed they want you to implement the following Jira ticket. Please proceed with the actual implementation.\n\n${description}`;

  const session = await devinApi.createSession(workPrompt, playbookId);

  await sessionStore.updateSessionField(issueKey, {
    sessionId: session.session_id,
    sessionUrl: session.url,
    phase: "working",
    lastPolledOutput: undefined,
  });

  await jiraApi.addComment(
    issueKey,
    `${MESSAGES.WORK_STARTED}${session.url}`
  );

  console.log(
    `Work session ${session.session_id} created for ${issueKey}`
  );
}

async function forwardCommentToDevin(
  issueKey: string,
  sessionId: string,
  commentText: string
): Promise<void> {
  try {
    await devinApi.sendMessage(sessionId, commentText);
    console.log(`Forwarded comment to Devin session ${sessionId} for ${issueKey}`);
  } catch (error) {
    console.error(
      `Failed to forward comment to Devin for ${issueKey}:`,
      error
    );
  }
}

function extractCommentText(body: unknown): string {
  if (typeof body === "string") return body;
  if (body && typeof body === "object") {
    return jiraApi.extractTextFromAdf(body);
  }
  return "";
}
