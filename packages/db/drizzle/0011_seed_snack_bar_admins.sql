-- Carry over the Snack Bar admins that used to be hardcoded by RC person ID
-- (Walter Min, Rose Hall). Users who haven't signed in yet aren't matched;
-- grant them the role after their first login.
UPDATE `user` SET `role` = 'snackBarAdmin' WHERE `rc_id` IN ('7212', '6834') AND `role` IS NULL;
