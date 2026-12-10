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
