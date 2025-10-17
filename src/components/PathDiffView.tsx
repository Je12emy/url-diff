import type { PathDifference } from "@/lib/url-diff";

interface PathDiffViewProps {
	differences: PathDifference[];
}

export function PathDiffView({ differences }: PathDiffViewProps) {
	if (differences.length === 0) {
		return (
			<p className="text-gray-500">
				Enter two valid URLs to see path differences.
			</p>
		);
	}

	return (
		<div className="p-4 bg-gray-800 rounded-md text-sm font-mono whitespace-pre-wrap">
			{differences.map((part, index) => {
				const style = part.added
					? "bg-green-800 text-green-100"
					: part.removed
						? "bg-red-800 text-red-100"
						: "text-gray-400";
				return (
					<span key={`${index}-${part.value}`} className={style}>
						{part.value}
					</span>
				);
			})}
		</div>
	);
}
