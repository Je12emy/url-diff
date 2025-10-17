import { createFileRoute } from "@tanstack/react-router";
import { useId, useMemo, useState } from "react";
import { ParamsTableView } from "@/components/ParamsTableView";
import { PathDiffView } from "@/components/PathDiffView";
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
		<div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 md:p-8">
			<div className="max-w-4xl mx-auto">
				<header className="text-center mb-8">
					<h1 className="text-4xl font-bold text-cyan-400">URL Diff Tool</h1>
					<p className="text-gray-400 mt-2">
						Compare two URLs to see the differences in their paths and search
						parameters.
					</p>
				</header>

				<main>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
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

					<div className="space-y-8">
						<div>
							<h2 className="text-2xl font-semibold mb-4 text-cyan-400 border-b border-gray-700 pb-2">
								Path Difference
							</h2>
							<PathDiffView differences={diffResult?.pathDifferences || []} />
						</div>

						<div>
							<h2 className="text-2xl font-semibold mb-4 text-cyan-400 border-b border-gray-700 pb-2">
								Search Parameter Comparison
							</h2>
							<ParamsTableView
								comparisons={diffResult?.paramComparisons || []}
							/>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
