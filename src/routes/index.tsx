import { createFileRoute } from "@tanstack/react-router";
import { useId, useMemo, useState } from "react";
import { ParamsTableView } from "@/components/ParamsTableView";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { diffUrls } from "@/lib/url-diff";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	const [originalUrl, setOriginalUrl] = useState("");
	const [targetUrl, setTargetUrl] = useState("");
	const originalId = useId();
	const targetId = useId();

	const diffResult = useMemo(() => {
		if (originalUrl && targetUrl) {
			return diffUrls(originalUrl, targetUrl);
		}
		return null;
	}, [originalUrl, targetUrl]);

	return (
		<div className="min-h-screen bg-background text-foreground relative overflow-hidden">
			{/* Subtle grid background overlay */}
			<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_29px,var(--border)_30px),linear-gradient(to_bottom,transparent_29px,var(--border)_30px)] opacity-[0.03] bg-[size:30px_30px]" />
			<div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-12">
				<header className="mb-10 text-center">
					<h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary terminal-glow">
						URL Diff Tool
					</h1>
					<p className="text-muted-foreground mt-4 max-w-2xl mx-auto leading-relaxed">
						Paste two URLs below to inspect differences in their path segments
						and query parameters in a terminal-inspired interface.
					</p>
				</header>

				<main className="space-y-12">
					<section className="border border-border rounded-lg p-6 bg-background-alt/60 backdrop-blur-sm shadow-sm">
						<h2 className="text-lg font-semibold mb-4 text-accent flex items-center gap-2">
							<span className="h-px flex-1 bg-border" />
							<span>Input URLs</span>
							<span className="h-px flex-1 bg-border" />
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div className="space-y-2">
								<Label htmlFor={originalId}>Original URL</Label>
								<Input
									id={originalId}
									type="url"
									placeholder="https://example.com/path?a=1&b=2"
									value={originalUrl}
									onChange={(e) => setOriginalUrl(e.target.value)}
									className="w-full"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor={targetId}>Target URL</Label>
								<Input
									id={targetId}
									type="url"
									placeholder="https://example.com/other/path?b=3&c=4"
									value={targetUrl}
									onChange={(e) => setTargetUrl(e.target.value)}
									className="w-full"
								/>
							</div>
						</div>
					</section>

					<section className="space-y-6">
						<h2 className="text-xl font-semibold text-accent flex items-center gap-3">
							<span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
							Search Parameter Comparison
						</h2>
						<ParamsTableView comparisons={diffResult?.paramComparisons || []} />
					</section>
				</main>
			</div>
		</div>
	);
}
