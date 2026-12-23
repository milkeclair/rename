import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { previewInput } from "../../../../../src/app/rename/file-list/preview/previewInput";
import { usePreview } from "../../../../../src/app/rename/file-list/preview/usePreview";
import type { Plan } from "../../../../../src/app/rename/model/types";
import { deferred } from "../../../../support/deferred";
import { workflow } from "../../../../support/workflow";

vi.mock("../../../../../src/app/rename/file-list/preview/previewInput", () => ({
	previewInput: vi.fn(),
}));
beforeEach(() => vi.clearAllMocks());
describe("usePreview", () => {
	it("計画と要求時の世代を通知し、同じ入力の再描画で再要求しない", async () => {
		const plan = { items: [], issue: "reply" };
		vi.mocked(previewInput).mockResolvedValue(plan);
		const dispatch = vi.fn();
		const value = {
			...workflow(),
			activity: { ...workflow().activity, revision: 3 },
		};
		const hook = renderHook(() => usePreview(value, dispatch));
		await act(async () => {});
		expect(dispatch).toHaveBeenCalledExactlyOnceWith({
			type: "preview",
			plan,
			revision: 3,
		});
		hook.rerender();
		expect(previewInput).toHaveBeenCalledTimes(1);
	});
	it("新入力へ切替後とunmount後の応答を捨てる", async () => {
		const old = deferred<Plan>();
		const current = deferred<Plan>();
		vi.mocked(previewInput)
			.mockReturnValueOnce(old.promise)
			.mockReturnValueOnce(current.promise);
		const dispatch = vi.fn();
		const hook = renderHook((value) => usePreview(value, dispatch), {
			initialProps: workflow(),
		});
		hook.rerender({
			...workflow(),
			activity: { ...workflow().activity, revision: 1 },
		});
		await act(async () => old.resolve({ items: [], issue: "old" }));
		expect(dispatch).not.toHaveBeenCalled();
		hook.unmount();
		await act(async () => current.resolve({ items: [], issue: "current" }));
		expect(dispatch).not.toHaveBeenCalled();
	});
});

describe("プレビューの実行条件", () => {
	it("空一覧・読込中・実行中・結果表示中には要求しない", () => {
		const dispatch = vi.fn();
		const empty = workflow();
		empty.input.entries = [];
		const running = workflow();
		running.execution = {
			status: "running",
			progress: { completed: 0, total: 1, name: "" },
		};
		const finished = workflow();
		finished.execution = { status: "result", result: { items: [], issue: "" } };

		for (const value of [
			empty,
			{ ...workflow(), activity: { ...workflow().activity, imports: 1 } },
			running,
			finished,
		]) {
			renderHook(() => usePreview(value, dispatch)).unmount();
		}

		expect(previewInput).not.toHaveBeenCalled();
	});
});
