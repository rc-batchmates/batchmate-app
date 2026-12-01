import { server } from "../context"
import { changePurchaseQuantity } from "../lib/snack-bar-quantity"

// "Buy another" on the purchase summary: one more of the same snack on the
// existing purchase.
export const snackBarBuyAnother = server.snackBarBuyAnother.handler(
	({ context, input }) => changePurchaseQuantity(context, input, 1),
)
