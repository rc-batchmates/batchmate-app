// Placeholder origin to resolve against; .invalid can never be a real host.
const BASE = "https://batchmate.invalid"

// The path to go to after logging in, or null unless it's a path on our own
// origin. Parsed with the URL API rather than a regex so it catches every form
// a browser treats as another host ("//evil.com", "/\evil.com",
// "/\t/evil.com"), and returns the normalized path so nothing downstream can
// read it differently.
export function safeRedirectPath(value: unknown): string | null {
	if (typeof value !== "string" || !value.startsWith("/")) return null
	let url: URL
	try {
		url = new URL(value, BASE)
	} catch {
		return null
	}
	// Dot segments can collapse into a leading "//" ("/..//evil.com"), which
	// is another host again once it's used as a URL.
	if (url.origin !== BASE || url.pathname.startsWith("//")) return null
	return url.pathname + url.search + url.hash
}
