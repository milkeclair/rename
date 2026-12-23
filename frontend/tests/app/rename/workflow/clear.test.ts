import { describe, expect, it } from "vitest";
import { reducer } from "../../../../src/app/rename/workflow/reducer";
import { entry } from "../../../support/entry";
import { resultItem } from "../../../support/resultItem";
import { workflow } from "../../../support/workflow";

describe("reducer: clear", () => {
	it.each([
		{ start: true, outputDir: true },
		{ start: true, outputDir: false },
		{ start: false, outputDir: true },
		{ start: false, outputDir: false },
	])("番号と出力先を個別にリセットする: %j", (reset) => {
		const value = workflow();
		value.input.settings = {
			start: "24",
			pattern: "photo-{番号:0000}",
			outputDir: "D:/out",
		};
		value.execution = {
			status: "result",
			result: { items: [resultItem()], issue: "" },
		};
		const next = reducer(value, { type: "clear", reset, revision: 4 });
		expect(next.input.entries).toEqual([]);
		expect(next.input.settings).toEqual({
			start: reset.start ? "1" : "24",
			outputDir: reset.outputDir ? "" : "D:/out",
			pattern: "photo-{番号:0000}",
		});
		expect(next.execution).toEqual({ status: "editing" });
		expect(next.message).toBe("");
	});

	it("一覧と出力先を空にし番号を1へ戻すが形式と並び順は保持する", () => {
		const value = workflow();
		value.input.settings = {
			start: "24",
			pattern: "photo-{番号:0000}",
			outputDir: "D:/out",
		};
		value.input.sort = { field: "created", descending: true };

		const next = reducer(value, {
			type: "clear",
			reset: { start: true, outputDir: true },
			revision: 4,
		});

		expect(next.input).toEqual({
			entries: [],
			settings: { start: "1", pattern: "photo-{番号:0000}", outputDir: "" },
			sort: { field: "created", descending: true },
		});
		expect(next.execution).toEqual({ status: "editing" });
		expect(next.preview).toEqual({ items: [], issue: "" });
		expect(value.input.settings.start).toBe("24");
	});
});

describe("親フォルダからの取込", () => {
	it("設定を保持してフォルダ順に取り込み、空と取消で一覧を維持する", () => {
		const original = workflow();
		original.input.settings = {
			pattern: "{番号}",
			start: "24",
			outputDir: "D:/out",
		};
		const loading = reducer(original, { type: "import-started", revision: 1 });
		const imported = reducer(loading, {
			type: "directories-imported",
			entries: [
				entry("1.jpg", { directory: "C:/parent/2" }),
				entry("2.jpg", { directory: "C:/parent/1" }),
				entry("1.jpg", { directory: "C:/parent/1" }),
			],
			revision: 2,
		});
		expect(imported.activity.imports).toBe(0);
		expect(imported.input.settings).toBe(original.input.settings);
		expect(imported.input.entries.map((item) => item.path)).toEqual([
			"C:/in/a.txt",
			"C:/parent/1/1.jpg",
			"C:/parent/1/2.jpg",
			"C:/parent/2/1.jpg",
		]);
		expect(imported.input.sort.field).toBe("directory");
		const empty = reducer(
			reducer(imported, { type: "import-started", revision: 3 }),
			{
				type: "directories-imported",
				entries: [],
				revision: 4,
			},
		);
		expect(empty.input).toBe(imported.input);
		expect(empty.message).toBe(
			"子フォルダの直下に追加できるファイルがありません。",
		);
		const cancelled = reducer(
			reducer(imported, { type: "import-started", revision: 5 }),
			{
				type: "import-cancelled",
				revision: 6,
			},
		);
		expect(cancelled.activity.imports).toBe(0);
		expect(cancelled.input).toBe(imported.input);
		expect(cancelled.message).toBe("");
	});
});
