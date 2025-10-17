import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { diffUrls } from "@/lib/url-diff";
import { cn } from "@/lib/utils";

interface SearchParamsSidebarProps {
	originalUrl: string;
	targetUrl: string;
	setOriginalUrl: (v: string) => void;
	setTargetUrl: (v: string) => void;
	className?: string;
	defaultOpen?: boolean;
}

interface EditableParamRow {
	key: string;
	originalValue: string | null;
	targetValue: string | null;
	isDifferent: boolean;
}

function safeParse(url: string): URL | null {
	try {
		return new URL(decodeURIComponent(url));
	} catch {
		return null;
	}
}

function buildUrlWithParams(
	urlString: string,
	params: Record<string, string | null>,
): string {
	const parsed = safeParse(urlString);
	if (!parsed) return urlString; // leave unchanged if invalid
	// Clear existing params then set based on provided (to handle removals)
	parsed.search = "";
	Object.entries(params).forEach(([key, value]) => {
		if (value !== null) {
			parsed.searchParams.set(key, value);
		}
	});
	return parsed.toString();
}

export function SearchParamsSidebar({
	originalUrl,
	targetUrl,
	setOriginalUrl,
	setTargetUrl,
	className,
	defaultOpen = true,
}: SearchParamsSidebarProps) {
	const diffResult = useMemo(() => {
		if (originalUrl && targetUrl) {
			return diffUrls(originalUrl, targetUrl);
		}
		return null;
	}, [originalUrl, targetUrl]);

	const params: EditableParamRow[] = diffResult?.paramComparisons || [];

	const [newKey, setNewKey] = useState("");
	const [newOriginalValue, setNewOriginalValue] = useState("");
	const [newTargetValue, setNewTargetValue] = useState("");
	const addKeyId = useId();
	const addOriginalId = useId();
	const addTargetId = useId();

	// Construct maps for current params so we can rebuild URLs on edit
	const originalMap = useMemo(() => {
		const m: Record<string, string | null> = {};
		params.forEach((p) => {
			m[p.key] = p.originalValue;
		});
		return m;
	}, [params]);
	const targetMap = useMemo(() => {
		const m: Record<string, string | null> = {};
		params.forEach((p) => {
			m[p.key] = p.targetValue;
		});
		return m;
	}, [params]);

	function updateOriginalParam(key: string, value: string | null) {
		const next = { ...originalMap, [key]: value };
		if (value === null) delete next[key];
		setOriginalUrl(buildUrlWithParams(originalUrl, next));
	}
	function updateTargetParam(key: string, value: string | null) {
		const next = { ...targetMap, [key]: value };
		if (value === null) delete next[key];
		setTargetUrl(buildUrlWithParams(targetUrl, next));
	}

	function handleAddParam(e: React.FormEvent) {
		e.preventDefault();
		const key = newKey.trim();
		if (!key) return;
		// Prevent overwriting existing keys silently
		if (params.some((p) => p.key === key)) {
			return;
		}
		const oMap = { ...originalMap, [key]: newOriginalValue };
		const tMap = { ...targetMap, [key]: newTargetValue };
		setOriginalUrl(buildUrlWithParams(originalUrl, oMap));
		setTargetUrl(buildUrlWithParams(targetUrl, tMap));
		setNewKey("");
		setNewOriginalValue("");
		setNewTargetValue("");
	}

	const isValid = Boolean(safeParse(originalUrl) && safeParse(targetUrl));
	const [open, setOpen] = useState(defaultOpen);

	return (
		<div
			className={cn(
				"border border-border rounded-lg bg-background-alt/70 backdrop-blur-sm",
				className,
			)}
		>
			<button
				type="button"
				onClick={() => setOpen((o) => !o)}
				className="w-full flex items-center justify-between px-5 py-3 text-left text-sm font-semibold tracking-wide uppercase text-accent hover:bg-background/40 transition-colors"
				aria-expanded={open}
			>
				<span>Search Params Editor</span>
				<span className="font-mono text-xs opacity-70">{open ? "−" : "+"}</span>
			</button>
			{open && (
				<div className="px-6 py-5 space-y-6 border-t border-border">
					{!isValid && (
						<p className="text-xs text-muted-foreground">
							Enter two valid absolute URLs to enable param editing.
						</p>
					)}
					{isValid && (
						<form
							onSubmit={handleAddParam}
							className="space-y-3 border border-border rounded-md px-4 py-5 bg-background shadow-sm"
						>
							<p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">
								Add Parameter
							</p>
							<div className="grid grid-cols-3 gap-4 items-end">
								<div className="space-y-1.5 col-span-1">
									<Label htmlFor={addKeyId}>Key</Label>
									<Input
										id={addKeyId}
										placeholder="utm_source"
										value={newKey}
										onChange={(e) => setNewKey(e.target.value)}
										className="h-9 text-xs"
									/>
								</div>
								<div className="space-y-1.5 col-span-1">
									<Label htmlFor={addOriginalId}>Original</Label>
									<Input
										id={addOriginalId}
										placeholder="value"
										value={newOriginalValue}
										onChange={(e) => setNewOriginalValue(e.target.value)}
										className="h-9 text-xs"
									/>
								</div>
								<div className="space-y-1.5 col-span-1">
									<Label htmlFor={addTargetId}>Target</Label>
									<Input
										id={addTargetId}
										placeholder="value"
										value={newTargetValue}
										onChange={(e) => setNewTargetValue(e.target.value)}
										className="h-9 text-xs"
									/>
								</div>
								<div className="col-span-3 flex justify-end pt-1">
									<button
										type="submit"
										disabled={!newKey.trim()}
										className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold disabled:opacity-50 disabled:pointer-events-none hover:bg-primary/90 transition-colors shadow-sm"
									>
										Add
									</button>
								</div>
							</div>
						</form>
					)}
					{isValid && params.length === 0 && (
						<p className="text-xs text-muted-foreground">
							No query parameters present.
						</p>
					)}
					{isValid && params.length > 0 && (
						<ul className="space-y-3">
							{params.map(
								({ key, originalValue, targetValue, isDifferent }) => {
									let diffClass = "";
									if (isDifferent) {
										if (originalValue == null && targetValue != null) {
											diffClass = "bg-success/15 border-success/40";
										} else if (originalValue != null && targetValue == null) {
											diffClass = "bg-destructive/20 border-destructive/40";
										} else if (originalValue !== targetValue) {
											diffClass = "bg-warning/25 border-warning/40";
										}
									}
									return (
										<li
											key={key}
											className={cn(
												"border border-border rounded-md px-4 py-3 text-xs space-y-3 group bg-background/60 backdrop-blur-sm",
												diffClass,
											)}
										>
											<div className="flex items-center justify-between">
												<span
													className="font-mono text-accent break-all"
													title={key}
												>
													{key}
												</span>
												<button
													type="button"
													onClick={() => {
														// Remove param entirely
														updateOriginalParam(key, null);
														updateTargetParam(key, null);
													}}
													className="text-[10px] uppercase tracking-wide font-semibold px-1.5 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground"
												>
													Remove
												</button>
											</div>
											<div className="grid md:grid-cols-2 gap-6 gap-y-4 items-start">
												<div className="space-y-2">
													<Label
														className="text-[10px]"
														htmlFor={`orig-${key}`}
													>
														Original
													</Label>
													<Input
														id={`orig-${key}`}
														value={originalValue ?? ""}
														disabled={originalValue === null}
														onChange={(e) =>
															updateOriginalParam(key, e.target.value)
														}
														className="h-8 text-[11px]"
													/>
													<div className="flex items-center gap-1.5 pt-1">
														<Switch
															id={`toggle-orig-${key}`}
															checked={originalValue !== null}
															onCheckedChange={(checked) =>
																updateOriginalParam(key, checked ? "" : null)
															}
															aria-label="Toggle original param presence"
														/>
														<Label
															htmlFor={`toggle-orig-${key}`}
															className="text-[10px]"
														>
															Present
														</Label>
													</div>
												</div>
												<div className="space-y-2">
													<Label className="text-[10px]" htmlFor={`tgt-${key}`}>
														Target
													</Label>
													<Input
														id={`tgt-${key}`}
														value={targetValue ?? ""}
														disabled={targetValue === null}
														onChange={(e) =>
															updateTargetParam(key, e.target.value)
														}
														className="h-8 text-[11px]"
													/>
													<div className="flex items-center gap-1.5 pt-1">
														<Switch
															id={`toggle-target-${key}`}
															checked={targetValue !== null}
															onCheckedChange={(checked) =>
																updateTargetParam(key, checked ? "" : null)
															}
															aria-label="Toggle target param presence"
														/>
														<Label
															htmlFor={`toggle-target-${key}`}
															className="text-[10px]"
														>
															Present
														</Label>
													</div>
												</div>
											</div>
										</li>
									);
								},
							)}
						</ul>
					)}
				</div>
			)}
		</div>
	);
}
