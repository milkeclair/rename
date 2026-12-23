import { beforeEach, describe, expect, it, vi } from "vitest";
import { preview } from "../../../../../src/app/rename/backend/preview";

import { previewInput } from "../../../../../src/app/rename/file-list/preview/previewInput";
import { input } from "../../../../support/input";
import { item } from "../../../../support/item";

vi.mock("../../../../../src/app/rename/backend/preview", () => ({
	preview: vi.fn(),
}));
beforeEach(() => vi.clearAllMocks());
describe("previewInput", () => {
	it("空一覧では通信しない", async () => {
		expect(await previewInput({ ...input(), entries: [] })).toEqual({
			items: [],
			issue: "",
		});
		expect(preview).not.toHaveBeenCalled();
	});
	it.each(["", " ", "1.5", "NaN", "9007199254740992"])(
		"無効な開始番号を拒否する: %s",
		async (start) => {
			expect(
				(
					await previewInput({
						...input(),
						settings: { ...input().settings, start },
					})
				).issue,
			).toBe("開始番号を整数で入力してください");
			expect(preview).not.toHaveBeenCalled();
		},
	);
	it("要求値を渡し返却計画を保持する", async () => {
		const plan = { items: [item()], issue: "" };
		vi.mocked(preview).mockResolvedValue(plan);
		expect(await previewInput(input())).toBe(plan);
		expect(preview).toHaveBeenCalledExactlyOnceWith({
			paths: ["C:/in/a.txt"],
			start: 1,
			pattern: "{番号:0000}",
			outputDir: "C:/out",
		});
	});
	it.each([new Error("failure"), "failure"])(
		"例外を計画のissueへ変換する",
		async (error) => {
			vi.mocked(preview).mockRejectedValue(error);
			expect(await previewInput(input())).toEqual({
				items: [],
				issue: "failure",
			});
		},
	);
});
