import { cleanup, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ExecutionFooter } from "../../../../src/app/rename/execution-footer/ExecutionFooter";
import { FileList } from "../../../../src/app/rename/file-list/FileList";
import { Rename } from "../../../../src/app/rename/screen/Rename";
import { useRename } from "../../../../src/app/rename/screen/useRename";
import { RenameSettings } from "../../../../src/app/rename/settings/RenameSettings";
import { resultItem } from "../../../support/resultItem";
import { workflow } from "../../../support/workflow";

vi.mock("../../../../src/app/rename/screen/useRename", () => ({
	useRename: vi.fn(),
}));
vi.mock("../../../../src/app/rename/file-list/FileList", () => ({
	FileList: vi.fn((_props: ComponentProps<typeof FileList>) => null),
}));
vi.mock("../../../../src/app/rename/settings/RenameSettings", () => ({
	RenameSettings: vi.fn(
		(_props: ComponentProps<typeof RenameSettings>) => null,
	),
}));
vi.mock("../../../../src/app/rename/execution-footer/ExecutionFooter", () => ({
	ExecutionFooter: vi.fn(
		(_props: ComponentProps<typeof ExecutionFooter>) => null,
	),
}));
afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});
function operations(value: ReturnType<typeof workflow>) {
	return {
		reset: {
			settings: { start: true, outputDir: true },
			update: vi.fn(),
			message: "",
		},
		workflow: value,
		run: {
			canExecute: value.execution.status === "editing",
			execute: vi.fn(async () => {}),
		},
		folders: {
			chooseOutput: vi.fn(async () => {}),
			chooseParent: vi.fn(async () => {}),
		},
		edits: {
			clear: vi.fn(),
			setSettings: vi.fn(),
			setSort: vi.fn(),
			reorder: vi.fn(),
			remove: vi.fn(),
		},
	};
}

describe("Rename", () => {
	it.each(["editing", "running", "result"])(
		"%sに応じた子コンポーネントの状態を渡す",
		(mode) => {
			const value = workflow();

			if (mode === "running") {
				value.execution = {
					status: "running",
					progress: { completed: 0, total: 1, name: "" },
				};
			}

			if (mode === "result") {
				value.execution = {
					status: "result",
					result: { items: [resultItem()], issue: "" },
				};
			}

			const api = operations(value);
			vi.mocked(useRename).mockReturnValue(api);
			render(<Rename />);
			expect(vi.mocked(FileList).mock.calls[0]?.[0]).toMatchObject({
				entries: value.input.entries,
				locked: mode !== "editing",
				toolbar: {
					canClear: mode !== "running",

					canImport: mode === "editing",
				},
				actions: {
					onChooseParent: api.folders.chooseParent,
					onRemove: api.edits.remove,
					onReorder: api.edits.reorder,
				},
			});
			expect(vi.mocked(RenameSettings).mock.calls[0]?.[0]).toMatchObject({
				settings: value.input.settings,
				disabled: mode !== "editing",
				onChange: api.edits.setSettings,
			});
			expect(vi.mocked(ExecutionFooter).mock.calls[0]?.[0]).toMatchObject({
				canExecute: mode === "editing",
				onExecute: api.run.execute,
			});
		},
	);
});

describe("Rename: clear availability", () => {
	it.each([0, 1])(
		"空一覧でもクリアでき、読込中は無効にする: imports=%s",
		(imports) => {
			const value = workflow();
			value.input.entries = [];
			value.input.settings = {
				...value.input.settings,
				start: "24",
				outputDir: "D:/out",
			};
			value.activity.imports = imports;
			vi.mocked(useRename).mockReturnValue({
				...operations(value),
				run: { canExecute: false, execute: vi.fn(async () => {}) },
			});
			render(<Rename />);

			expect(vi.mocked(FileList).mock.calls[0]?.[0].toolbar.canClear).toBe(
				imports === 0,
			);
			expect(vi.mocked(FileList).mock.calls[0]?.[0].toolbar.canImport).toBe(
				imports === 0,
			);
		},
	);
});
