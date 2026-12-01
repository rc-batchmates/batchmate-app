CREATE TABLE `snack_ledger_entry` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`sku_id` text,
	`sku_name` text,
	`quantity` integer DEFAULT 1 NOT NULL,
	`amount_cents` integer NOT NULL,
	`source` text NOT NULL,
	`note` text,
	`payment_recipient` text,
	`idempotency_key` text,
	`recorded_by` text,
	`voided_at` integer,
	`voided_by` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sku_id`) REFERENCES `snack_sku`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`recorded_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`voided_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `snack_ledger_entry_idempotency_key_unique` ON `snack_ledger_entry` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `snack_ledger_entry_user_id_idx` ON `snack_ledger_entry` (`user_id`,`id`);--> statement-breakpoint
CREATE INDEX `snack_ledger_entry_created_at_idx` ON `snack_ledger_entry` (`created_at`);--> statement-breakpoint
CREATE TABLE `snack_sku` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`price_cents` integer NOT NULL,
	`archived_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `session` ADD `impersonated_by` text;--> statement-breakpoint
ALTER TABLE `user` ADD `zulip_id` integer;--> statement-breakpoint
ALTER TABLE `user` ADD `role` text;--> statement-breakpoint
ALTER TABLE `user` ADD `banned` integer DEFAULT false;--> statement-breakpoint
ALTER TABLE `user` ADD `ban_reason` text;--> statement-breakpoint
ALTER TABLE `user` ADD `ban_expires` integer;--> statement-breakpoint
-- Carry over the Snack Bar admins that used to be hardcoded by RC person ID.
-- Rose collects payments, so she's the treasurer (the settle-up contact). Her
-- Zulip ID was also hardcoded in the app; later logins keep it in sync from
-- her RC profile. Users who haven't signed in yet aren't matched; grant them
-- the role after their first login.
UPDATE `user` SET `role` = 'snackBarAdmin' WHERE `rc_id` = '7212' AND `role` IS NULL;--> statement-breakpoint
UPDATE `user` SET `role` = 'snackBarTreasurer', `zulip_id` = coalesce(`zulip_id`, 902138) WHERE `rc_id` = '6834' AND `role` IS NULL;
