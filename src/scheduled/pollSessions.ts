import { MESSAGES } from "../utils/constants";
import * as devinApi from "../services/devinApi";
import * as jiraApi from "../services/jiraApi";
import * as sessionStore from "../services/sessionStore";

export async function handler(): Promise<void> {
  const activeKeys = await sessionStore.getActiveSessionKeys();
  if (activeKeys.length === 0) return;

  console.log(`Polling ${activeKeys.length} active session(s)`);

  for (const issueKey of activeKeys) {
    try {
      await pollSingleSession(issueKey);
    } catch (error) {
      console.error(`Error polling session for ${issueKey}:`, error);
    }
  }
}

async function pollSingleSession(issueKey: string): Promise<void> {
  const mapping = await sessionStore.getSession(issueKey);
  if (!mapping) {
    await sessionStore.removeSession(issueKey);
    return;
  }

  const session = await devinApi.getSession(mapping.sessionId);

  if (mapping.phase === "working" && session.status_enum === "finished") {
    await handleWorkCompleted(issueKey, mapping.sessionUrl);
    return;
  }

  if (session.status_enum === "finished" && mapping.phase === "planning") {
    console.log(
      `Planning session finished for ${issueKey}, keeping mapping for comment flow`
    );
  }

  if (session.status_enum === "stopped") {
    console.log(`Session stopped for ${issueKey}, cleaning up`);
    await sessionStore.removeSession(issueKey);
    return;
  }

  const currentOutput = session.structured_output
    ? JSON.stringify(session.structured_output)
    : undefined;

  if (
    currentOutput &&
    currentOutput !== mapping.lastPolledOutput
  ) {
    await postDevinResponseToJira(issueKey, session.structured_output);
    await sessionStore.updateSessionField(issueKey, {
      lastPolledOutput: currentOutput,
    });
  }
}

async function handleWorkCompleted(
  issueKey: string,
  sessionUrl: string
): Promise<void> {
  await jiraApi.addComment(
    issueKey,
    `${MESSAGES.WORK_COMPLETED}${sessionUrl}`
  );

  await sessionStore.updateSessionPhase(issueKey, "completed");
  await sessionStore.removeSession(issueKey);

  console.log(`Work completed for ${issueKey}`);
}

async function postDevinResponseToJira(
  issueKey: string,
  structuredOutput: Record<string, unknown> | undefined
): Promise<void> {
  if (!structuredOutput) return;

  const latestResponse =
    (structuredOutput.latest_response as string) ??
    (structuredOutput.response as string) ??
    (structuredOutput.message as string);

  if (!latestResponse) return;

  const commentBody = `[Devin] ${latestResponse}`;
  await jiraApi.addComment(issueKey, commentBody);

  console.log(`Posted Devin response to ${issueKey}`);
}
