import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chooseParent } from "../../../../src/app/rename/backend/chooseParent";
import { inspectChildren } from "../../../../src/app/rename/backend/inspectChildren";

import { useDirectoryImport } from "../../../../src/app/rename/file-list/useDirectoryImport";
import type { Entry } from "../../../../src/app/rename/model/types";
import { deferred } from "../../../support/deferred";
import { entry } from "../../../support/entry";
import { interaction } from "../../../support/interaction";

vi.mock("../../../../src/app/rename/backend/chooseParent", () => ({
	chooseParent: vi.fn(),
}));
vi.mock("../../../../src/app/rename/backend/inspectChildren", () => ({
	inspectChildren: vi.fn(),
}));
beforeEach(() => vi.clearAllMocks());

describe("useDirectoryImport", () => {
	it("親フォルダを選択して子フォルダのファイルを読み込む", async () => {
		vi.mocked(chooseParent).mockResolvedValue("C:/parent");
		const entries = [entry("1.jpg", { directory: "C:/parent/1" })];
		vi.mocked(inspectChildren).mockResolvedValue(entries);
		const dispatch = vi.fn();
		const control = interaction();
		control.invalidate.mockReturnValueOnce(1).mockReturnValueOnce(2);
		const hook = renderHook(() => useDirectoryImport(dispatch, control));
		await act(async () => hook.result.current());
		expect(inspectChildren).toHaveBeenCalledExactlyOnceWith("C:/parent");
		expect(dispatch.mock.calls).toEqual([
			[{ type: "import-started", revision: 1 }],
			[{ type: "directories-imported", entries, revision: 2 }],
		]);
	});

	it("取消では走査せず読込状態を終了する", async () => {
		vi.mocked(chooseParent).mockResolvedValue("");
		const dispatch = vi.fn();
		const hook = renderHook(() => useDirectoryImport(dispatch, interaction()));
		await act(async () => hook.result.current());
		expect(inspectChildren).not.toHaveBeenCalled();
		expect(dispatch).toHaveBeenLastCalledWith({
			type: "import-cancelled",
			revision: 1,
		});
	});

	it("選択中の再呼出しを抑止し、完了後は再選択できる", async () => {
		const selection = deferred<string>();
		vi.mocked(chooseParent).mockReturnValue(selection.promise);
		const hook = renderHook(() => useDirectoryImport(vi.fn(), interaction()));
		const pending = hook.result.current();
		await act(async () => hook.result.current());
		expect(chooseParent).toHaveBeenCalledTimes(1);
		await act(async () => {
			selection.resolve("");
			await pending;
		});
		await act(async () => hook.result.current());
		expect(chooseParent).toHaveBeenCalledTimes(2);
	});
});

describe("選択制限と失敗", () => {
	it("ロック中は選択しない", async () => {
		const control = interaction();
		control.locked.current = true;
		const dispatch = vi.fn();
		const hook = renderHook(() => useDirectoryImport(dispatch, control));
		await act(async () => hook.result.current());
		expect(chooseParent).not.toHaveBeenCalled();
		expect(dispatch).not.toHaveBeenCalled();
	});

	it.each(["choose", "inspect"])(
		"失敗を通知して再選択できる: %s",
		async (stage) => {
			vi.mocked(chooseParent).mockResolvedValue("C:/parent");

			if (stage === "choose") {
				vi.mocked(chooseParent).mockRejectedValueOnce("failed");
			} else {
				vi.mocked(inspectChildren).mockRejectedValueOnce(new Error("failed"));
			}

			const dispatch = vi.fn();
			const hook = renderHook(() =>
				useDirectoryImport(dispatch, interaction()),
			);
			await act(async () => hook.result.current());
			expect(dispatch).toHaveBeenLastCalledWith({
				type: "import-failed",
				message: "failed",
				revision: 1,
			});
			vi.mocked(chooseParent).mockResolvedValue("");
			await act(async () => hook.result.current());
			expect(dispatch).toHaveBeenLastCalledWith({
				type: "import-cancelled",
				revision: 1,
			});
		},
	);
});

describe("アンマウント", () => {
	it("選択中に寿命が終わると走査しない", async () => {
		const selection = deferred<string>();
		vi.mocked(chooseParent).mockReturnValue(selection.promise);
		const control = interaction();
		const dispatch = vi.fn();
		const hook = renderHook(() => useDirectoryImport(dispatch, control));
		const pending = hook.result.current();
		control.lifetime.current.abort();
		await act(async () => {
			selection.resolve("C:/parent");
			await pending;
		});
		expect(inspectChildren).not.toHaveBeenCalled();
		expect(dispatch).toHaveBeenCalledTimes(1);
	});

	it.each([false, true])(
		"走査中に寿命が終わると結果を通知しない: failed=%s",
		async (failed) => {
			const response = deferred<Entry[]>();
			vi.mocked(chooseParent).mockResolvedValue("C:/parent");
			vi.mocked(inspectChildren).mockReturnValue(response.promise);
			const control = interaction();
			const dispatch = vi.fn();
			const hook = renderHook(() => useDirectoryImport(dispatch, control));
			const pending = hook.result.current();
			await act(async () => {
				await Promise.resolve();
			});
			control.lifetime.current.abort();
			await act(async () => {
				if (failed) {
					response.reject(new Error("failed"));
				} else {
					response.resolve([entry()]);
				}

				await pending;
			});
			expect(dispatch).toHaveBeenCalledTimes(1);
		},
	);
});
