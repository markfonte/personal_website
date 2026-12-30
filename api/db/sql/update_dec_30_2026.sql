-- Some schedule events ask guests for their own answer.
-- Run this before the code that uses the table is live.

-- One row per guest for each schedule event that asks for its own answer.
CREATE TABLE rsvp_events
(
    guestid VARCHAR(100) NOT NULL,
    event VARCHAR(100) NOT NULL,
    attending INTEGER NOT NULL,
    updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(guestid, event),
    FOREIGN KEY(guestid) REFERENCES rsvp_guests(guestid) ON DELETE CASCADE
);
