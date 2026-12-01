import { snackLedgerEntry, snackSku } from "@batchmate/db/schema"
import { ORPCError } from "@orpc/server"
import { and, eq, gt, isNull, sql } from "drizzle-orm"
import type { BaseContext } from "../context"
import {
	canUserVoid,
	getBalanceCents,
	getLatestPaymentAt,
	parseIdOrNotFound,
	requireUser,
	selectEntries,
	toEntryDto,
	unitPriceCents,
} from "./snack-bar"

// "Buy another" (+1) and "Undo one" (-1) on the purchase summary change an
// existing purchase's quantity instead of recording or voiding a whole entry.
// Allowed only while the purchase could still be undone, and priced at the
// unit price it was bought at. The update applies only if the quantity is
// still what the client saw, so a retried or double-sent tap changes it once.
export async function changePurchaseQuantity(
	context: Pick<BaseContext, "db" | "user">,
	input: { id: string; expectedQuantity: number },
	delta: 1 | -1,
) {
	const sessionUser = requireUser(context)
	const id = parseIdOrNotFound(input.id, "sle")

	const entry = await context.db
		.select()
		.from(snackLedgerEntry)
		.where(
			and(
				eq(snackLedgerEntry.id, id),
				eq(snackLedgerEntry.userId, sessionUser.id),
			),
		)
		.get()
	if (!entry) {
		throw new ORPCError("NOT_FOUND")
	}

	const latestPaymentAt = await getLatestPaymentAt(context.db, sessionUser.id)
	if (!canUserVoid(entry, latestPaymentAt)) {
		throw new ORPCError("BAD_REQUEST", {
			message: entry.voidedAt
				? "This purchase was undone. Tap the tag again to buy one."
				: delta > 0
					? "This purchase can't be changed anymore. Tap the tag again to buy another."
					: "This purchase can't be changed anymore. Ask a Snack Bar admin if something's wrong.",
		})
	}

	if (delta < 0 && input.expectedQuantity <= 1) {
		throw new ORPCError("BAD_REQUEST", {
			message: "Use Undo to remove the last one.",
		})
	}

	if (delta > 0 && entry.skuId) {
		const sku = await context.db
			.select({ name: snackSku.name, archivedAt: snackSku.archivedAt })
			.from(snackSku)
			.where(eq(snackSku.id, entry.skuId))
			.get()
		if (sku?.archivedAt) {
			throw new ORPCError("BAD_REQUEST", {
				message: `${sku.name} is no longer sold.`,
			})
		}
	}

	const unit = unitPriceCents(entry)
	await context.db
		.update(snackLedgerEntry)
		.set({
			quantity: sql`${snackLedgerEntry.quantity} + ${delta}`,
			amountCents: sql`${snackLedgerEntry.amountCents} + ${delta * unit}`,
		})
		.where(
			and(
				eq(snackLedgerEntry.id, id),
				eq(snackLedgerEntry.quantity, input.expectedQuantity),
				isNull(snackLedgerEntry.voidedAt),
				// Never take a purchase below one; voiding is Undo's job.
				delta < 0 ? gt(snackLedgerEntry.quantity, 1) : undefined,
			),
		)

	const [row, balanceCents] = await Promise.all([
		selectEntries(context.db).where(eq(snackLedgerEntry.id, id)).get(),
		getBalanceCents(context.db, sessionUser.id),
	])
	if (!row) {
		throw new ORPCError("NOT_FOUND")
	}
	return {
		entry: toEntryDto(row, canUserVoid(row.entry, latestPaymentAt)),
		balanceCents,
	}
}
