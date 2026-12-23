import { describe, expect, it } from "vitest";
import { reducer } from "../../../../src/app/rename/workflow/reducer";
import type { Action } from "../../../../src/app/rename/workflow/types";
import { entry } from "../../../support/entry";
import { resultItem } from "../../../support/resultItem";
import { workflow } from "../../../support/workflow";

const request = { paths: ["a"], pattern: "{番号}", start: 1, outputDir: "out" };

const cases: { action: Action; expected: object }[] = [
	{
		action: {
			type: "input",
			change: { type: "output", outputDir: "D:/out" },
			revision: 2,
		},
		expected: {
			input: { settings: { outputDir: "D:/out" } },
			preview: null,
			activity: { revision: 2 },
		},
	},
	{
		action: { type: "import-started", revision: 2 },
		expected: {
			activity: { imports: 1, revision: 2 },
			preview: null,
			message: "",
		},
	},
	{
		action: { type: "imported", entries: [entry("b")], revision: 2 },
		expected: {
			activity: { imports: 0, revision: 2 },
			preview: null,
			message: "",
		},
	},
	{
		action: { type: "import-failed", message: "failure", revision: 2 },
		expected: { activity: { imports: 0, revision: 2 }, message: "failure" },
	},
	{
		action: {
			type: "preview",
			plan: { items: [], issue: "bad" },
			revision: 0,
		},
		expected: { preview: { items: [], issue: "bad" } },
	},
	{
		action: { type: "started", request },
		expected: {
			execution: {
				status: "running",
				progress: { completed: 0, total: 1, name: "" },
			},
		},
	},
	{
		action: {
			type: "finished",
			request,
			result: { items: [resultItem()], issue: "" },
		},
		expected: {
			input: { settings: { start: "2" } },
			execution: { status: "result" },
		},
	},
	{
		action: { type: "execution-failed", message: "failure", revision: 2 },
		expected: {
			execution: { status: "editing" },
			preview: null,
			message: "failure",
			activity: { revision: 2 },
		},
	},
	{
		action: { type: "message", message: "hello" },
		expected: { message: "hello" },
	},
	{
		action: {
			type: "clear",
			reset: { start: true, outputDir: true },
			revision: 2,
		},
		expected: {
			input: { entries: [] },
			preview: { items: [], issue: "" },
			execution: { status: "editing" },
			message: "",
			activity: { revision: 2 },
		},
	},
];
describe("reducer", () => {
	it.each(cases)(
		"$action.typeの変更を適用し元状態を保持する",
		({ action, expected }) => {
			const value = {
				...workflow(),
				activity: {
					revision: 0,
					imports:
						action.type === "imported" || action.type === "import-failed"
							? 1
							: 0,
				},
			};
			const before = structuredClone(value);
			expect(reducer(value, action)).toMatchObject(expected);
			expect(value).toEqual(before);
		},
	);
	it("実行中は入力とプレビューを拒否し進捗だけを更新する", () => {
		const value = reducer(workflow(), { type: "started", request });
		expect(
			reducer(value, {
				type: "input",
				change: { type: "remove", path: "a" },
				revision: 1,
			}),
		).toBe(value);
		expect(
			reducer(value, {
				type: "preview",
				plan: { items: [], issue: "" },
				revision: 0,
			}),
		).toBe(value);
		const progress = { completed: 1, total: 1, name: "a" };
		expect(reducer(value, { type: "progress", progress }).execution).toEqual({
			status: "running",
			progress,
		});
		const editing = workflow();
		expect(reducer(editing, { type: "progress", progress })).toBe(editing);
	});
});

describe("読込結果の反映", () => {
	it("古いプレビューを拒否する", () => {
		const value = {
			...workflow(),
			activity: { ...workflow().activity, revision: 3 },
		};
		expect(
			reducer(value, {
				type: "preview",
				plan: { items: [], issue: "" },
				revision: 2,
			}),
		).toBe(value);
	});
	it("空の読込結果を通知し、既存の入力を保つ", () => {
		const value = {
			...workflow(),
			activity: { ...workflow().activity, imports: 1 },
		};
		const next = reducer(value, { type: "imported", entries: [], revision: 2 });
		expect(next.activity.imports).toBe(0);
		expect(next.input.entries).toEqual(value.input.entries);
		expect(next.message).toContain("追加できるファイルがありません");
	});
});
