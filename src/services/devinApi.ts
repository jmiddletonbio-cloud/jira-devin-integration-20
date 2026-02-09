import { fetch } from "@forge/api";
import {
  DEVIN_API_BASE,
  DEVIN_PLAYBOOK_MACRO,
} from "../utils/constants";
import type {
  DevinCreateSessionResponse,
  DevinPlaybook,
  DevinSession,
} from "../utils/types";

function getApiKey(): string {
  const key = process.env.DEVIN_API_KEY;
  if (!key) {
    throw new Error("DEVIN_API_KEY environment variable is not set");
  }
  return key;
}

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${getApiKey()}`,
    "Content-Type": "application/json",
  };
}

export async function createSession(
  prompt: string,
  playbook_id?: string
): Promise<DevinCreateSessionResponse> {
  const body: Record<string, unknown> = { prompt, idempotent: true };
  if (playbook_id) {
    body.playbook_id = playbook_id;
  }

  const response = await fetch(`${DEVIN_API_BASE}/sessions`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Devin API: Failed to create session (${response.status}): ${text}`
    );
  }

  return (await response.json()) as DevinCreateSessionResponse;
}

export async function getSession(sessionId: string): Promise<DevinSession> {
  const response = await fetch(`${DEVIN_API_BASE}/sessions/${sessionId}`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Devin API: Failed to get session ${sessionId} (${response.status}): ${text}`
    );
  }

  return (await response.json()) as DevinSession;
}

export async function sendMessage(
  sessionId: string,
  message: string
): Promise<void> {
  const response = await fetch(
    `${DEVIN_API_BASE}/sessions/${sessionId}/message`,
    {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ message }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Devin API: Failed to send message to session ${sessionId} (${response.status}): ${text}`
    );
  }
}

export async function listPlaybooks(): Promise<DevinPlaybook[]> {
  const response = await fetch(`${DEVIN_API_BASE}/playbooks`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Devin API: Failed to list playbooks (${response.status}): ${text}`
    );
  }

  const data = (await response.json()) as { playbooks: DevinPlaybook[] };
  return data.playbooks;
}

export async function findPlaybookByMacro(): Promise<string | undefined> {
  const playbooks = await listPlaybooks();
  const match = playbooks.find(
    (p) => p.macro === DEVIN_PLAYBOOK_MACRO || p.name === DEVIN_PLAYBOOK_MACRO
  );
  return match?.playbook_id;
}
