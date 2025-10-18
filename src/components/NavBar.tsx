import { Link, useRouterState } from "@tanstack/react-router";
import { clsx } from "clsx";
import { Github } from "lucide-react";

// Simple top navigation between single and bulk diff pages
export function NavBar() {
	const { location } = useRouterState();
	const path = location.pathname;

	const items: { to: string; label: string }[] = [
		{ to: "/", label: "Single Diff" },
		{ to: "/bulk", label: "Bulk Diff" },
	];

	return (
		<nav className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 h-14 flex items-center justify-between gap-6">
				<div className="flex items-center gap-4">
					<span className="text-sm font-semibold tracking-wide text-primary">
						URL Diff
					</span>
					<ul className="flex items-center gap-1">
						{items.map((item) => {
							const active =
								path === item.to || (item.to === "/" && path === "");
							return (
								<li key={item.to}>
									<Link
										to={item.to as "/" | "/bulk"}
										className={clsx(
											"px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
											"hover:bg-muted/60 hover:text-foreground",
											active
												? "bg-primary text-primary-foreground shadow-sm"
												: "text-muted-foreground",
										)}
									>
										{item.label}
									</Link>
								</li>
							);
						})}
					</ul>
				</div>
				<div className="flex items-center gap-3">
					<a
						href="https://github.com/Je12emy/url-diff"
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted/50"
					>
						<Github className="w-4 h-4" />
						<span>Repo</span>
					</a>
				</div>
			</div>
		</nav>
	);
}
