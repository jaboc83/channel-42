import type { Topic } from "./sources.ts";

export const localTopicLabels = {
  local: "Around town",
  civic: "Lakeville civic",
  outdoors: "Outdoors",
  culture: "Arts & culture",
} as const;
export type LocalTopic = keyof typeof localTopicLabels;
export const localTopicOrder = ["civic", "outdoors", "culture"] as const;
export type LocalTopicFilter = typeof localTopicOrder[number];
export type LocalTopics = Record<LocalTopicFilter, boolean>;
export const defaultLocalTopics: LocalTopics = { civic: true, outdoors: true, culture: true };

// Category precedence keeps the optional topic filters independent.
// Lakeville civic news is primary even when a story also covers parks or arts.
export function localTopicFor(topics: readonly Topic[]): LocalTopic | undefined {
  return (["civic", "outdoors", "culture", "local"] as const).find(topic => topics.includes(topic));
}

// General local headlines always pass topic filtering, even for devices that saved the old toggle as off.
export function matchesLocalTopics(topics: readonly Topic[], preferences: LocalTopics): boolean {
  const category = localTopicFor(topics);
  return category === "local" || (category !== undefined && preferences[category]);
}

export function readLocalTopicPrefs(value: unknown): LocalTopics {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...defaultLocalTopics };
  const input = value as Record<string, unknown>;
  const result = { ...defaultLocalTopics };
  for (const topic of localTopicOrder) if (typeof input[topic] === "boolean") result[topic] = input[topic];
  return result;
}
