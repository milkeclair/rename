import { DragDropManager } from "@dnd-kit/dom";
import { Sortable } from "@dnd-kit/dom/sortable";
import type { DragEndEvent } from "@dnd-kit/react";
import { DragDropProvider } from "@dnd-kit/react";
import { cleanup, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileList } from "../../../../src/app/rename/file-list/FileList";
import { FileRow } from "../../../../src/app/rename/file-list/row/FileRow";
import { FileToolbar } from "../../../../src/app/rename/file-list/toolbar/FileToolbar";
import { entry } from "../../../support/entry";
import { item } from "../../../support/item";
import { resultItem } from "../../../support/resultItem";

vi.mock("@dnd-kit/react", async (importOriginal) => ({
	...(await importOriginal<typeof import("@dnd-kit/react")>()),
	DragDropProvider: vi.fn(
		({ children }: ComponentProps<typeof DragDropProvider>) => <>{children}</>,
	),
}));
vi.mock("../../../../src/app/rename/file-list/row/FileRow", () => ({
	FileRow: vi.fn((_props: ComponentProps<typeof FileRow>) => null),
}));
vi.mock("../../../../src/app/rename/file-list/toolbar/FileToolbar", () => ({
	FileToolbar: vi.fn((_props: ComponentProps<typeof FileToolbar>) => null),
}));
afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});
function props() {
	return {
		entries: [entry()],
		output: {
			plan: { items: [item()], issue: "" },
			result: { items: [resultItem()], issue: "" },
		},
		locked: false,
		toolbar: {
			sort: { field: "name" as const, descending: false },

			canClear: true,
			canImport: true,
		},
		actions: {
			onChooseParent: vi.fn(async () => {}),
			onSort: vi.fn(),
			onReorder: vi.fn(),
			onRemove: vi.fn(),
			onClear: vi.fn(),
		},
	};
}
describe("FileList", () => {
	it("行へ対応する計画と結果、ツールバーへ操作を渡す", () => {
		const value = props();
		render(<FileList {...value} />);
		expect(vi.mocked(FileRow).mock.calls[0]?.[0]).toEqual({
			entry: value.entries[0],
			index: 0,
			output: {
				plan: value.output.plan.items[0],
				result: value.output.result.items[0],
			},
			disabled: false,
			onRemove: value.actions.onRemove,
		});
		expect(vi.mocked(FileToolbar).mock.calls[0]?.[0]).toMatchObject({
			count: 1,
			toolbar: { canClear: true, canImport: true },
			actions: {
				onClear: value.actions.onClear,
				onChooseParent: value.actions.onChooseParent,
				onSort: value.actions.onSort,
			},
		});
	});
});

describe("ドラッグによる並べ替え", () => {
	it.each([
		{ locked: false, canceled: false, index: 1, allowed: true },
		{ locked: true, canceled: false, index: 1, allowed: false },
		{ locked: false, canceled: true, index: 1, allowed: false },
		{ locked: false, canceled: false, index: 0, allowed: false },
		{ locked: false, canceled: false, index: 8, allowed: false },
	])(
		"完了位置を使い、ロック・取消・未移動なら並べ替えない",
		({ locked, canceled, index, allowed }) => {
			const first = entry();
			const second = { ...entry(), path: "C:/in/b.txt", name: "b.txt" };
			const value = { ...props(), entries: [first, second], locked };
			const manager = new DragDropManager({ plugins: [], sensors: [] });
			const sortable = new Sortable(
				{ id: first.path, index: 0, plugins: [] },
				undefined,
			);
			vi.spyOn(sortable, "initialIndex", "get").mockReturnValue(0);
			sortable.index = index;

			const event: DragEndEvent = {
				canceled,
				operation: {
					...manager.dragOperation.snapshot(),
					source: sortable.draggable,
				},
				suspend: () => ({ resume: vi.fn(), abort: vi.fn() }),
			};

			render(<FileList {...value} />);
			vi.mocked(DragDropProvider).mock.calls[0]?.[0].onDragEnd?.(
				event,
				manager,
			);

			expect(value.actions.onReorder).toHaveBeenCalledTimes(allowed ? 1 : 0);

			if (allowed) {
				expect(value.actions.onReorder).toHaveBeenCalledWith(
					first.path,
					second.path,
				);
			}

			sortable.destroy();
			manager.destroy();
		},
	);
	it("空一覧は行を作らない", () => {
		render(<FileList {...props()} entries={[]} />);
		expect(FileRow).not.toHaveBeenCalled();
	});
});
