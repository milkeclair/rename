import { Execute } from "../../../../bindings/github.com/milkeclair/rename/backend/app/app";
import type { Request, Result } from "../model/types";

export async function execute({
	paths,
	pattern,
	start,
	outputDir,
}: Request): Promise<Result> {
	const response = await Execute({ paths, pattern, start, outputDir });

	return { ...response, items: response.items ?? [] };
}
