DROP INDEX `snack_ledger_entry_user_id_idx`;--> statement-breakpoint
CREATE INDEX `snack_ledger_entry_user_id_idx` ON `snack_ledger_entry` (`user_id`,`id`);