import { server } from "../context"
import { changePurchaseQuantity } from "../lib/snack-bar-quantity"

// "Undo one" on the purchase summary: takes one snack off a purchase with a
// quantity above one. The last one is removed by voiding (snackBarVoid).
export const snackBarRemoveOne = server.snackBarRemoveOne.handler(
	({ context, input }) => changePurchaseQuantity(context, input, -1),
)
