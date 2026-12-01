import { server } from "../context"
import {
	getBalanceCents,
	getSettleUpContact,
	isAdmin,
	requireUser,
} from "../lib/snack-bar"

export const snackBarSummary = server.snackBarSummary.handler(
	async ({ context }) => {
		const sessionUser = requireUser(context)
		const [balanceCents, contact] = await Promise.all([
			getBalanceCents(context.db, sessionUser.id),
			getSettleUpContact(context.db),
		])
		return { balanceCents, isAdmin: isAdmin(sessionUser), contact }
	},
)
