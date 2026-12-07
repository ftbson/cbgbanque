CREATE TABLE IF NOT EXISTS `public_loan_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`salary` real NOT NULL,
	`gender` text NOT NULL,
	`repayment_period_months` integer NOT NULL,
	`profession` text NOT NULL,
	`loan_amount` real NOT NULL,
	`locale` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL
);
