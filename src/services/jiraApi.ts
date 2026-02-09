import api, { route } from "@forge/api";
import { BOT_COMMENT_MARKER } from "../utils/constants";

export async function getIssueDescription(issueKey: string): Promise<string> {
  const response = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=description,summary`);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Jira API: Failed to get issue ${issueKey} (${response.status}): ${text}`
    );
  }

  const data = await response.json();
  const summary: string = data.fields?.summary ?? "";
  const description: string = extractTextFromAdf(data.fields?.description) ?? "";

  return `**${summary}**\n\n${description}`;
}

export async function addComment(
  issueKey: string,
  bodyText: string
): Promise<void> {
  const adfBody = {
    body: {
      type: "doc",
      version: 1,
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: bodyText,
            },
          ],
        },
      ],
    },
  };

  const response = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adfBody),
    });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Jira API: Failed to add comment to ${issueKey} (${response.status}): ${text}`
    );
  }
}

export async function getIssueLabels(issueKey: string): Promise<string[]> {
  const response = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=labels`);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Jira API: Failed to get labels for ${issueKey} (${response.status}): ${text}`
    );
  }

  const data = await response.json();
  return (data.fields?.labels as string[]) ?? [];
}

export function extractTextFromAdf(adf: unknown): string {
  if (!adf || typeof adf !== "object") return "";
  const node = adf as { type?: string; text?: string; content?: unknown[] };

  if (node.type === "text" && typeof node.text === "string") {
    return node.text;
  }

  if (Array.isArray(node.content)) {
    return node.content.map((child) => extractTextFromAdf(child)).join("\n");
  }

  return "";
}

export function isCommentFromBot(commentBody: string): boolean {
  return commentBody.trim().startsWith(BOT_COMMENT_MARKER);
}
