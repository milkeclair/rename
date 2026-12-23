import { Events } from "@wailsio/runtime";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseProgress } from "../../../../src/app/rename/backend/parseProgress";
import { subscribeToFiles } from "../../../../src/app/rename/backend/subscribeToFiles";
import { subscribeToProgress } from "../../../../src/app/rename/backend/subscribeToProgress";

vi.mock("@wailsio/runtime", async (original) => {
	const { Events } = await original<typeof import("@wailsio/runtime")>();

	return { Events: { ...Events, On: vi.fn() } };
});
beforeEach(() => vi.clearAllMocks());
describe("subscribeToFiles", () => {
	it("ファイルパスを通知し購読ごとの解除関数を返す", () => {
		const cleanup = vi.fn();
		vi.mocked(Events.On).mockReturnValue(cleanup);
		const callback = vi.fn();
		expect(subscribeToFiles(callback)).toBe(cleanup);
		expect(Events.On).toHaveBeenCalledWith(
			"rename:files-dropped",
			expect.any(Function),
		);
		const receive = vi.mocked(Events.On).mock.calls[0]?.[1];

		if (!receive) {
			throw new Error("ファイル購読がありません");
		}

		receive(new Events.WailsEvent("rename:files-dropped", ["a", "b"]));
		expect(callback).toHaveBeenCalledExactlyOnceWith(["a", "b"]);
	});
	it.each([
		{ payload: null },
		{ payload: 1 },
		{ payload: "a" },
		{ payload: {} },
		{ payload: ["a", 1] },
	])("不正なパス通知を拒否する: %j", ({ payload }) => {
		const callback = vi.fn();
		subscribeToFiles(callback);
		const receive = vi.mocked(Events.On).mock.calls[0]?.[1];

		if (!receive) {
			throw new Error("ファイル購読がありません");
		}

		receive(new Events.WailsEvent("rename:files-dropped", payload));
		expect(callback).not.toHaveBeenCalled();
	});
});
describe("subscribeToProgress", () => {
	it("正しい進捗だけを通知し解除関数を返す", () => {
		const cleanup = vi.fn();
		vi.mocked(Events.On).mockReturnValue(cleanup);
		const callback = vi.fn();
		expect(subscribeToProgress(callback)).toBe(cleanup);
		expect(Events.On).toHaveBeenCalledWith(
			"rename:progress",
			expect.any(Function),
		);
		const receive = vi.mocked(Events.On).mock.calls[0]?.[1];

		if (!receive) {
			throw new Error("進捗購読がありません");
		}

		[
			null,
			1,
			"bad",
			{},
			{ completed: "1", total: 2, name: "a" },
			{ completed: 1, name: "a" },
			{ completed: 1, total: 2, name: 3 },
		].forEach((value) => {
			receive(new Events.WailsEvent("rename:progress", value));
		});
		expect(callback).not.toHaveBeenCalled();
		const progress = { completed: 1, total: 2, name: "a", extra: true };
		receive(new Events.WailsEvent("rename:progress", progress));
		expect(callback).toHaveBeenCalledExactlyOnceWith({
			completed: 1,
			total: 2,
			name: "a",
		});
	});
});

describe("parseProgress", () => {
	const invalidProgress = 4;
	it.each([
		null,
		undefined,
		invalidProgress,
		"text",
		{},
		{ completed: 1 },
		{ completed: 1, total: "2", name: "a" },
		{ completed: 1, total: 2, name: null },
	])("不正な通知を拒否する: %j", (value) => {
		expect(parseProgress(value)).toBeNull();
	});
	it("通知から必要な値だけを取り出す", () => {
		expect(
			parseProgress({ completed: 0, total: 2, name: "", extra: true }),
		).toEqual({
			completed: 0,
			total: 2,
			name: "",
		});
	});
});
