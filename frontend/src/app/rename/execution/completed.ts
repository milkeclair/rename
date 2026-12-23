import { Status } from "../../../../bindings/github.com/milkeclair/rename/backend/internal/renamer/models";
export function completed(status: string): boolean {
	return status === Status.StatusDone || status === Status.StatusUnchanged;
}
