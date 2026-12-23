import type { Progress } from "../model/types";

export function parseProgress(value: unknown): Progress | null {
	if (typeof value !== "object" || value === null) {
		return null;
	}

	const completed = "completed" in value ? value.completed : undefined;
	const total = "total" in value ? value.total : undefined;
	const name = "name" in value ? value.name : undefined;

	if (
		typeof completed === "number" &&
		typeof total === "number" &&
		typeof name === "string"
	) {
		return { completed, total, name };
	} else {
		return null;
	}
}
