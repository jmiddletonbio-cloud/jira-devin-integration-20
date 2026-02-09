export interface DevinSession {
  session_id: string;
  url: string;
  status_enum: DevinSessionStatus;
  structured_output?: Record<string, unknown>;
  title?: string;
}

export type DevinSessionStatus =
  | "running"
  | "blocked"
  | "finished"
  | "stopped";

export interface DevinCreateSessionRequest {
  prompt: string;
  playbook_id?: string;
  idempotent?: boolean;
}

export interface DevinCreateSessionResponse {
  session_id: string;
  url: string;
}

export interface DevinSendMessageRequest {
  message: string;
}

export interface DevinPlaybook {
  playbook_id: string;
  name: string;
  macro?: string;
}

export interface SessionMapping {
  issueKey: string;
  issueId: string;
  sessionId: string;
  sessionUrl: string;
  phase: SessionPhase;
  lastPolledOutput?: string;
  createdAt: string;
}

export type SessionPhase =
  | "planning"
  | "awaiting_start_confirmation"
  | "awaiting_start_yes"
  | "working"
  | "completed";

export interface JiraIssueEvent {
  issue: JiraIssue;
  atlassianId?: string;
  changelog?: JiraChangelog;
  associatedUsers?: JiraAssociatedUsers;
}

export interface JiraCommentEvent {
  issue: JiraIssue;
  atlassianId?: string;
  comment: JiraComment;
  associatedUsers?: JiraAssociatedUsers;
}

export interface JiraIssue {
  id: string;
  key: string;
  fields?: {
    summary?: string;
    description?: string;
    labels?: string[];
    assignee?: {
      accountId: string;
      displayName: string;
    };
  };
}

export interface JiraComment {
  id: string;
  body?: string | JiraAdfDocument;
  author?: {
    accountId: string;
    displayName: string;
  };
  created?: string;
  updated?: string;
}

export interface JiraAdfDocument {
  type: "doc";
  version: 1;
  content: JiraAdfNode[];
}

export interface JiraAdfNode {
  type: string;
  text?: string;
  content?: JiraAdfNode[];
}

export interface JiraChangelog {
  items: JiraChangelogItem[];
}

export interface JiraChangelogItem {
  field: string;
  fieldtype: string;
  from: string | null;
  fromString: string | null;
  to: string | null;
  toString: string | null;
}

export interface JiraAssociatedUsers {
  users: Array<{
    accountId: string;
    displayName: string;
  }>;
}
