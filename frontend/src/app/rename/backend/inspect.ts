import { Inspect } from "../../../../bindings/github.com/milkeclair/rename/backend/app/app";
import type { Entry } from "../model/types";

export async function inspect(paths: string[]): Promise<Entry[]> {
	return (await Inspect(paths)) ?? [];
}
