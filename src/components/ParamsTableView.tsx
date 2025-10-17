import type { ParamComparison } from "@/lib/url-diff";

interface ParamsTableViewProps {
	comparisons: ParamComparison[];
}

export function ParamsTableView({ comparisons }: ParamsTableViewProps) {
	if (comparisons.length === 0) {
		return (
			<p className="text-gray-500">
				Enter two valid URLs to see parameter differences.
			</p>
		);
	}

	return (
		<div className="p-4 bg-gray-800 rounded-md">
			<table className="w-full text-sm text-left">
				<thead className="border-b border-gray-700 text-gray-400">
					<tr>
						<th className="p-2">Parameter Key</th>
						<th className="p-2">Original URL</th>
						<th className="p-2">Target URL</th>
					</tr>
				</thead>
				<tbody>
					{comparisons.map(
						({ key, originalValue, targetValue, isDifferent }) => (
							<tr
								key={key}
								className={`border-b border-gray-700 last:border-b-0 ${
									isDifferent ? "bg-yellow-900/50" : ""
								}`}
							>
								<td className="p-2 font-mono text-cyan-400">{key}</td>
								<td className="p-2 font-mono">
									{originalValue ?? <span className="text-gray-500">--</span>}
								</td>
								<td className="p-2 font-mono">
									{targetValue ?? <span className="text-gray-500">--</span>}
								</td>
							</tr>
						),
					)}
				</tbody>
			</table>
		</div>
	);
}
