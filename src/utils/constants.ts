export const DEVIN_API_BASE = "https://api.devin.ai/v1";

export const DEVIN_ASSIGNEE_NAME = "Devin";

export const DEVIN_LABEL = "Devin-Assigned";

export const DEVIN_PLAYBOOK_MACRO = "!Jira-Assigned";

export const STORAGE_PREFIX = "session:";

export const ACTIVE_SESSIONS_KEY = "active-sessions";

export const BOT_COMMENT_MARKER = "[Devin]";

export const KEYWORDS = {
  START_WORK: "start work",
  CONFIRM_YES: "yes",
} as const;

export const MESSAGES = {
  SESSION_CREATED: `${BOT_COMMENT_MARKER} Hey! I've picked up this ticket and started a Devin session to review it. I'll post updates here as I work through it.\n\nSession: `,
  START_WORK_CONFIRMATION: `${BOT_COMMENT_MARKER} Confirming, you want me to start on this now? I'll spin up a new Devin session to do the actual work. Reply "yes" to confirm.`,
  WORK_STARTED: `${BOT_COMMENT_MARKER} Alright, kicking off the work session now! I'll post the results here when it's done.\n\nWork session: `,
  WORK_COMPLETED: `${BOT_COMMENT_MARKER} I've completed the work! Here's the session link: `,
  ALREADY_TRACKED: `${BOT_COMMENT_MARKER} This ticket already has an active Devin session.`,
  FORWARDED_TO_DEVIN: `${BOT_COMMENT_MARKER} Got it — I've forwarded your message to Devin.`,
} as const;
