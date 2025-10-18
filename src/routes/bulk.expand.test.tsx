import { fireEvent, render, screen } from "@testing-library/react";
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { BulkPage } from "./bulk";

// Helper to create a File object with CSV content
function createCsvFile(contents: string, name = "test.csv") {
	return new File([contents], name, { type: "text/csv" });
}

describe("BulkPage row expansion", () => {
	it("shows a View button per parsed row and toggles expanded diff", async () => {
		const csv = `original,target\nhttps://example.com/path?a=1&b=2,https://example.com/path?a=1&b=3`;
		render(<BulkPage />);

		const input = screen.getByLabelText(/csv file/i) as HTMLInputElement;
		const file = createCsvFile(csv);
		// Ensure .text exists (older jsdom versions may omit)
		if (!("text" in file)) {
			Object.defineProperty(file, "text", { value: async () => csv });
		}
		// Simulate file selection
		await fireEvent.change(input, { target: { files: [file] } });

		// Row should appear with a View button
		const viewBtn = await screen.findByRole("button", { name: /view/i });
		expect(viewBtn).toBeTruthy();
		// There can be multiple occurrences of the word Differing; ensure at least one status cell rendered
		const differingEls = screen.getAllByText(/Differing/i);
		expect(differingEls.length).toBeGreaterThan(0);

		// Expand
		fireEvent.click(viewBtn);
		// Path Diff label should become visible in expanded section
		const pathLabel = await screen.findByText(/Path Diff/i);
		expect(pathLabel).toBeTruthy();

		// Hide
		const hideBtn = screen.getByRole("button", { name: /hide/i });
		fireEvent.click(hideBtn);
		// After hiding, Path Diff label should not be visible
		expect(screen.queryByText(/Path Diff/i)).toBeNull();
	});
});
