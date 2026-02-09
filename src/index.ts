import { handler as onIssueAssignedHandler } from "./triggers/onIssueAssigned";
import { handler as onIssueUpdatedHandler } from "./triggers/onIssueUpdated";
import { handler as onCommentCreatedHandler } from "./triggers/onCommentCreated";
import { handler as pollSessionsHandler } from "./scheduled/pollSessions";

export const onIssueAssigned = onIssueAssignedHandler;
export const onIssueUpdated = onIssueUpdatedHandler;
export const onCommentCreated = onCommentCreatedHandler;
export const pollSessions = pollSessionsHandler;
