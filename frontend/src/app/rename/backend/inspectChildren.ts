import { InspectChildren } from "../../../../bindings/github.com/milkeclair/rename/backend/app/app";
import type { Entry } from "../model/types";

export async function inspectChildren(path: string): Promise<Entry[]> {
	return (await InspectChildren(path)) ?? [];
}
