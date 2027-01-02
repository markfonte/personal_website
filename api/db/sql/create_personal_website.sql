-- CREATE SCHEMA --

CREATE TABLE pages
(
    pagename VARCHAR(30) PRIMARY KEY
);

-- One row per page, updated every time it is liked. Unique users are "enforced" by using cookies
CREATE TABLE likes
(
    likeid INTEGER PRIMARY KEY,
    pagename VARCHAR(30) NOT NULL,
    numlikes INTEGER NOT NULL,
    updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(pagename) REFERENCES pages(pagename) ON DELETE CASCADE
);


-- INSERT DEFAULT VALUES --

INSERT INTO pages
    (pagename)
VALUES
    ('home');

INSERT INTO pages
    (pagename)
VALUES
    ('work');

INSERT INTO pages
    (pagename)
VALUES
    ('contact');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('home', 0);

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('work', 0);

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('contact', 0);

-- Cards, from update_july_16_2024.sql

INSERT INTO pages
    (pagename)
VALUES
    ('tesla_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('tesla_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('justlight_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('justlight_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('amazon_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('amazon_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('jpmorgan_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('jpmorgan_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('laz_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('laz_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('completed_coursework_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('completed_coursework_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('mi_symptoms_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('mi_symptoms_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('mhacks_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('mhacks_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('walklens_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('walklens_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('spartahack_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('spartahack_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('clipp_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('clipp_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('road_mapper_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('road_mapper_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('revolution_uc_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('revolution_uc_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('grizzhacks_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('grizzhacks_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('spotlight_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('spotlight_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('welcome_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('welcome_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('gimble_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('gimble_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('sammy_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('sammy_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('tic_tac_toe_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('tic_tac_toe_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('doggie_doodles_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('doggie_doodles_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('tech_stack_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('tech_stack_card', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('news_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('news_card', 0);

-- The Blog page and the UMich card had like buttons but no rows, so their likes were never saved.

INSERT INTO pages
    (pagename)
VALUES
    ('blog');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('blog', 0);

INSERT INTO pages
    (pagename)
VALUES
    ('umich_card');

INSERT INTO likes
    (pagename, numlikes)
VALUES
    ('umich_card', 0);


-- Wedding RSVPs. The guest list lives in api/wedding_guests.json on the server,
-- so these tables only hold answers, keyed by the ids in that file.

-- One row per party that has responded
CREATE TABLE rsvp_parties
(
    partyid VARCHAR(100) PRIMARY KEY,
    note TEXT,
    song TEXT,
    updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- One row per guest in a party that has responded.
CREATE TABLE rsvp_guests
(
    guestid VARCHAR(100) PRIMARY KEY,
    partyid VARCHAR(100) NOT NULL,
    attending INTEGER NOT NULL,
    dietary TEXT,
    updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(partyid) REFERENCES rsvp_parties(partyid) ON DELETE CASCADE
);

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

-- One row per browser that has sent roses, under a random id. The guest id is only there
-- while the guest shows their name, so anonymous roses can't be traced to anyone.
CREATE TABLE rose_senders
(
    senderid VARCHAR(36) PRIMARY KEY,
    guestid VARCHAR(100),
    roses INTEGER NOT NULL
);


-- The main site is one page with one like button now, so the likes of its old pages and its cards count there.

UPDATE likes
SET numlikes = (
    SELECT SUM(numlikes) FROM likes
    WHERE pagename IN
        ('home', 'work', 'contact', 'welcome_card', 'news_card', 'gimble_card', 'tech_stack_card', 'tic_tac_toe_card')
)
WHERE pagename = 'home';

DELETE FROM likes
WHERE pagename IN
    ('work', 'contact', 'welcome_card', 'news_card', 'gimble_card', 'tech_stack_card', 'tic_tac_toe_card');

DELETE FROM pages
WHERE pagename IN
    ('work', 'contact', 'welcome_card', 'news_card', 'gimble_card', 'tech_stack_card', 'tic_tac_toe_card');
