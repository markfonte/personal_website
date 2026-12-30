-- Guests can send roses after they RSVP.
-- Run this before the code that uses the table is live.

-- One row per browser that has sent roses, under a random id. The guest id is only there
-- while the guest shows their name, so anonymous roses can't be traced to anyone.
CREATE TABLE rose_senders
(
    senderid VARCHAR(36) PRIMARY KEY,
    guestid VARCHAR(100),
    roses INTEGER NOT NULL
);
