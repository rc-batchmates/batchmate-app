-- Carry over the Snack Bar admins that used to be hardcoded by RC person ID.
-- Rose collects payments, so she's the treasurer (the settle-up contact). Her
-- Zulip ID was also hardcoded in the app; later logins keep it in sync from
-- her RC profile. Users who haven't signed in yet aren't matched; grant them
-- the role after their first login.
UPDATE `user` SET `role` = 'snackBarAdmin' WHERE `rc_id` = '7212' AND `role` IS NULL;--> statement-breakpoint
UPDATE `user` SET `role` = 'snackBarTreasurer', `zulip_id` = coalesce(`zulip_id`, 902138) WHERE `rc_id` = '6834' AND `role` IS NULL;
