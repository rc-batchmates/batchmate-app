import { createAccessControl } from "better-auth/plugins/access"
import { defaultStatements } from "better-auth/plugins/admin/access"

// Roles live in user.role (comma-separated for more than one) and are
// managed through Better Auth's admin plugin. Grant a role with
// auth.api.setRole, or directly in D1:
//   UPDATE user SET role = 'snackBarAdmin' WHERE rc_id = '<RC id>';
const statements = {
	...defaultStatements,
	snackBar: ["manage"],
} as const

export const ac = createAccessControl(statements)

export const roles = {
	user: ac.newRole({ user: [], session: [] }),
	// Deliberately narrower than Better Auth's default admin. No impersonate:
	// door unlocks run as the session user, so they'd be logged against
	// someone else's card. No update/set-password/create/delete: adminUpdateUser
	// can write any user column, including the door-system IDs.
	admin: ac.newRole({
		user: ["list", "get", "set-role", "ban"],
		session: ["list", "revoke"],
		snackBar: ["manage"],
	}),
	// Manages SKUs, tags, balances, payments and exports.
	snackBarAdmin: ac.newRole({ snackBar: ["manage"] }),
	// A Snack Bar admin who also collects payments: the app tells people to
	// message them on Zulip to settle up.
	snackBarTreasurer: ac.newRole({ snackBar: ["manage"] }),
}

export type Role = keyof typeof roles

export const adminOptions = { ac, roles, adminRoles: ["admin"] }

type Permissions = {
	[K in keyof typeof statements]?: (typeof statements)[K][number][]
}

const authorizers: Record<
	string,
	{ authorize: (permissions: Permissions) => { success: boolean } }
> = roles

export function hasPermission(
	role: string | null | undefined,
	permissions: Permissions,
) {
	return (role || "user")
		.split(",")
		.some(
			(r) =>
				Object.hasOwn(authorizers, r) &&
				authorizers[r].authorize(permissions).success,
		)
}

export function hasRole(role: string | null | undefined, name: Role) {
	return (role ?? "").split(",").includes(name)
}
