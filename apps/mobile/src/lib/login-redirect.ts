import { safeRedirectPath } from "@batchmate/api-client/redirect"
import type { Href } from "expo-router"

// Where to go after logging in, e.g. a Snack Bar link tapped while logged
// out. In-app paths only.
export function loginRedirectTarget(redirect: unknown): Href {
	return (safeRedirectPath(redirect) as Href | null) ?? "/(app)"
}
