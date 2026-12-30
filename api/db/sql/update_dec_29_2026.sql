-- Plus-ones no longer exist, so guests don't type a name when they RSVP.
-- Run this after the code that stopped using the column is live.
ALTER TABLE rsvp_guests DROP COLUMN name;
