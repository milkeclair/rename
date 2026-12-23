import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	ChooseOutput,
	ChooseParent,
	Execute,
	Inspect,
	InspectChildren,
	Preview,
} from "../../../../bindings/github.com/milkeclair/rename/backend/app/app";
import { Status } from "../../../../bindings/github.com/milkeclair/rename/backend/internal/renamer/models";
import { chooseOutput } from "../../../../src/app/rename/backend/chooseOutput";
import { chooseParent } from "../../../../src/app/rename/backend/chooseParent";
import { execute } from "../../../../src/app/rename/backend/execute";
import { inspect } from "../../../../src/app/rename/backend/inspect";
import { inspectChildren } from "../../../../src/app/rename/backend/inspectChildren";
import { preview } from "../../../../src/app/rename/backend/preview";

import { entry } from "../../../support/entry";
import { item } from "../../../support/item";
import { resultItem } from "../../../support/resultItem";

vi.mock("../../../../bindings/github.com/milkeclair/rename/backend/app/app");
beforeEach(() => vi.clearAllMocks());
describe("renameBackend", () => {
	it("各操作の引数と結果をWailsへ接続する", async () => {
		const request = {
			paths: ["a"],
			pattern: "{番号}",
			start: 1,
			outputDir: "D:/out",
		};
		const entries = [entry()];
		const plan = { items: [item()], issue: "" };
		const result = {
			items: [{ ...resultItem(), status: Status.StatusDone }],
			issue: "",
		};
		vi.mocked(Inspect).mockResolvedValue(entries);
		vi.mocked(Preview).mockResolvedValue(plan);
		vi.mocked(Execute).mockResolvedValue(result);
		vi.mocked(ChooseOutput).mockResolvedValue("D:/out");
		vi.mocked(ChooseParent).mockResolvedValue("C:/parent");
		vi.mocked(InspectChildren).mockResolvedValue(entries);
		expect(await inspect(["a"])).toEqual(entries);
		expect(Inspect).toHaveBeenCalledExactlyOnceWith(["a"]);
		expect(await preview(request)).toEqual(plan);
		expect(Preview).toHaveBeenCalledExactlyOnceWith(request);
		expect(await execute(request)).toEqual(result);
		expect(Execute).toHaveBeenCalledExactlyOnceWith(request);
		expect(await chooseOutput()).toBe("D:/out");
		expect(await chooseParent()).toBe("C:/parent");
		expect(await inspectChildren("C:/parent")).toEqual(entries);
		expect(InspectChildren).toHaveBeenCalledExactlyOnceWith("C:/parent");
	});
});

describe("Wails の応答", () => {
	it("Goのnil配列を空配列に正規化する", async () => {
		const request = {
			paths: [],
			pattern: "{番号}",
			start: 1,
			outputDir: "D:/out",
		};
		vi.mocked(Inspect).mockResolvedValue(null);
		vi.mocked(InspectChildren).mockResolvedValue(null);
		vi.mocked(Preview).mockResolvedValue({ items: null, issue: "invalid" });
		vi.mocked(Execute).mockResolvedValue({ items: null, issue: "failed" });
		expect(await inspect([])).toEqual([]);
		expect(await inspectChildren("C:/parent")).toEqual([]);
		expect(await preview(request)).toEqual({
			items: [],
			issue: "invalid",
		});
		expect(await execute(request)).toEqual({
			items: [],
			issue: "failed",
		});
	});
	it("Goの実行エラーを呼出側へ伝える", async () => {
		const error = new Error("failed");
		vi.mocked(Execute).mockRejectedValue(error);
		await expect(
			execute({
				paths: ["a"],
				pattern: "{番号}",
				start: 1,
				outputDir: "D:/out",
			}),
		).rejects.toBe(error);
	});
});
