// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { diffUrls } from "@/lib/url-diff";
import { ParamsTableView } from "./ParamsTableView";

describe("ParamsTableView nested diff UI", () => {
	it("renders second-level nested diff when expanded", async () => {
		// Create two URLs whose query param 'redirect' contains nested differing URLs
		const original =
			"https://host.com/?redirect=https://example.com/path/one?a=1&b=2";
		const target =
			"https://host.com/?redirect=https://example.com/path/two?a=2&b=2";
		const topDiff = diffUrls(original, target);
		expect(topDiff).toBeTruthy();
		if (!topDiff) throw new Error("Expected diff result");
		// Confirm nested diff exists for redirect param
		const redirectParam = topDiff.paramComparisons.find(
			(p) => p.key === "redirect",
		);
		expect(redirectParam?.nestedDiff).toBeTruthy();

		render(<ParamsTableView comparisons={topDiff.paramComparisons} />);

		// Find the View button in redirect row
		const viewBtn = screen.getByRole("button", { name: /view/i });
		fireEvent.click(viewBtn);

		// After expansion, nested path diff heading should appear.
		const nestedHeading = await screen.findByText(/Nested Path Diff/i);
		expect(nestedHeading).toBeTruthy();

		// There should be a second-level table row for key 'a' with modified value.
		const keyCell = await screen.findAllByText("a");
		expect(keyCell.length).toBeGreaterThan(0);
	});
});
