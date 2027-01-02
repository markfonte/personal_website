-- The main site is one page with one like button now, so the likes of its old pages and its cards count there.
-- Run this once the one-page version is live, because the old one still shows these likes.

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
