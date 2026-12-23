import { describe, expect, it } from "vitest";
import { canExecute } from "../../../../src/app/rename/execution/canExecute";
import type { RenameState } from "../../../../src/app/rename/workflow/types";
import { item } from "../../../support/item";
import { workflow } from "../../../support/workflow";

describe("canExecute", () => {
	it("入力と有効な計画が揃えば実行できる", () =>
		expect(canExecute(workflow())).toBe(true));
	const cases: Partial<RenameState>[] = [
		{ preview: null },
		{ activity: { imports: 1, revision: 0 } },
		{ input: { ...workflow().input, entries: [] } },
		{ preview: { items: [], issue: "" } },
		{ preview: { items: [item(), item()], issue: "" } },
		{ preview: { items: [item()], issue: "error" } },
		{ preview: { items: [item("error")], issue: "" } },
		{
			execution: {
				status: "running",
				progress: { completed: 0, total: 1, name: "" },
			},
		},
		{ execution: { status: "result", result: { items: [], issue: "" } } },
	];
	it.each(cases)("実行条件が欠けた場合は拒否する: %j", (change) =>
		expect(canExecute({ ...workflow(), ...change })).toBe(false),
	);
});
