import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NavBar } from "./NavBar";

interface MockLinkProps {
	to: string;
	className?: string;
	children: React.ReactNode;
}
vi.mock("@tanstack/react-router", () => ({
	Link: (props: MockLinkProps) => (
		<a href={props.to} className={props.className}>
			{props.children}
		</a>
	),
	useRouterState: () => ({ location: { pathname: "/bulk" } }),
}));

describe("NavBar", () => {
	it("renders navigation links", () => {
		render(<NavBar />);
		expect(screen.getByText("Single Diff")).toBeTruthy();
		expect(screen.getByText("Bulk Diff")).toBeTruthy();
	});

	it("applies active style to current route (bulk)", () => {
		render(<NavBar />);
		const bulkLink = screen.getByText("Bulk Diff");
		const singleLink = screen.getByText("Single Diff");
		expect(bulkLink.className).toMatch(/bg-primary/);
		expect(singleLink.className).not.toMatch(/bg-primary/);
	});
});
