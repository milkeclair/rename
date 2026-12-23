import { Preview } from "../../../../bindings/github.com/milkeclair/rename/backend/app/app";
import type { Plan, Request } from "../model/types";

export async function preview({
	paths,
	pattern,
	start,
	outputDir,
}: Request): Promise<Plan> {
	const response = await Preview({ paths, pattern, start, outputDir });

	return { ...response, items: response.items ?? [] };
}
