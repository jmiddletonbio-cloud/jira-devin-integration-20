import { storage } from "@forge/api";
import { STORAGE_PREFIX, ACTIVE_SESSIONS_KEY } from "../utils/constants";
import type { SessionMapping, SessionPhase } from "../utils/types";

function storageKey(issueKey: string): string {
  return `${STORAGE_PREFIX}${issueKey}`;
}

export async function saveSession(mapping: SessionMapping): Promise<void> {
  await storage.set(storageKey(mapping.issueKey), mapping);
  await addToActiveList(mapping.issueKey);
}

export async function getSession(
  issueKey: string
): Promise<SessionMapping | undefined> {
  const data = await storage.get(storageKey(issueKey));
  return data as SessionMapping | undefined;
}

export async function updateSessionPhase(
  issueKey: string,
  phase: SessionPhase
): Promise<void> {
  const existing = await getSession(issueKey);
  if (!existing) return;
  existing.phase = phase;
  await storage.set(storageKey(issueKey), existing);
}

export async function updateSessionField(
  issueKey: string,
  updates: Partial<SessionMapping>
): Promise<void> {
  const existing = await getSession(issueKey);
  if (!existing) return;
  const updated = { ...existing, ...updates };
  await storage.set(storageKey(issueKey), updated);
}

export async function removeSession(issueKey: string): Promise<void> {
  await storage.delete(storageKey(issueKey));
  await removeFromActiveList(issueKey);
}

export async function getActiveSessionKeys(): Promise<string[]> {
  const keys = await storage.get(ACTIVE_SESSIONS_KEY);
  return (keys as string[]) ?? [];
}

async function addToActiveList(issueKey: string): Promise<void> {
  const keys = await getActiveSessionKeys();
  if (!keys.includes(issueKey)) {
    keys.push(issueKey);
    await storage.set(ACTIVE_SESSIONS_KEY, keys);
  }
}

async function removeFromActiveList(issueKey: string): Promise<void> {
  const keys = await getActiveSessionKeys();
  const filtered = keys.filter((k) => k !== issueKey);
  await storage.set(ACTIVE_SESSIONS_KEY, filtered);
}
