import type { Topic } from "./sources.ts";

export const localTopicLabels = {
  local: "Around town",
  civic: "Lakeville civic",
  outdoors: "Outdoors",
  culture: "Arts & culture",
} as const;
export type LocalTopic = keyof typeof localTopicLabels;
export type LocalTopics = Record<LocalTopic, boolean>;
export const localTopicOrder = ["local", "civic", "outdoors", "culture"] as const;
export const defaultLocalTopics: LocalTopics = { local: true, civic: true, outdoors: true, culture: true };

// A headline goes in one filter bucket so turning off a topic actually hides it.
// Lakeville civic news is primary even when a story also covers parks or arts.
export function localTopicFor(topics: readonly Topic[]): LocalTopic | undefined {
  return (["civic", "outdoors", "culture", "local"] as const).find(topic => topics.includes(topic));
}

export function readLocalTopicPrefs(value: unknown): LocalTopics {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...defaultLocalTopics };
  const input = value as Record<string, unknown>;
  const result = { ...defaultLocalTopics };
  for (const topic of localTopicOrder) if (typeof input[topic] === "boolean") result[topic] = input[topic];
  return result;
}
