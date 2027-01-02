## Install
Creating DB script requires sqlite3:
```sh
sudo apt install sqlite3
```

Git hooks require ruby:
```sh
sudo apt install ruby
```

## Environment
From `/api` directory, copy `.env.example` to `.env` and set `WEDDING_PASSWORD`. That value gates the wedding page at `/ellie`. To send guests a link that logs them in, put the password after a `#`, like `https://mark.fonte.com/wedding#temporary`. This needs a password of only letters and numbers. Capitals and spaces don't matter when a guest types it, but they do for the admin password. Browsers don't send that part to the server, and the page takes it out of the address bar once it works. Someone who is already logged in keeps their login. Changing the password breaks every link already sent.

Copy `wedding_content.example.json` to `wedding_content.json` and fill it in. It holds the wedding page content, which the API only sends after the password is entered. Keep real details out of git, because this repo is public. Each list key matches a page path such as `schedule` or `things-to-do`, and a page with no entries shows "Coming soon". On `things-to-do` and `faqs`, an entry with only a `heading` starts a new group. Each group on `things-to-do` gets a button above the places, so keep its heading short. Changes show up without restarting the API.

On `home`, `message` is the welcome text under the RSVP button. It can link to pages on this site, like the answers on `faqs` below. `story` adds a section below it that opens when a guest clicks its `title`. Its `parts` are paragraphs in order. A part can also be a photo from `api/wedding_photos/`, with its `width`, `height` and a `caption` for screen readers, or an `aside` in small italics. `signOff` and `lastPhoto` are optional and always show, below the story.

Entries on `schedule` are the events on its timeline, in order. Each needs a `title`, a `date` like `"2030-06-01"`, a `time` such as `"5:00 PM"` and a `venue`. With a short `starts` like `"5 PM"`, the timeline shows "Sat 5 PM" instead of the date. An `address` adds a Directions button, an `addressNote` like `"Text us for the address."` shows below the venue, and an `icon` can be `rings`, `drinks`, `party`, `home`, `swim` or `dinner`. `details`, `dressCode`, `food`, `parking` and `tickets` are optional notes, each with its own icon. A `parkingLink`, with a `label` and a `url`, adds a link to a page on this site after the `parking` note. To link straight to an event, give it an `id` like `"party"` and use `/ellie/schedule?open=party`. From the day of the first event, the page opens on the next one.

Entries on `hotels` are the areas to stay in, on the Lodging page. Each needs a `title`, a `subtitle` such as `"Hotel"` to group them by, and an `icon` that is `house` or `hotel`. Optional parts are `details`, a short `badge`, `airportMinutes`, up to two `links` to find a place, and `picks`, a few places to look at, each with a `label` and a `url`. An entry without an `area` is the overview. It lists the areas that have a `bestFor`, a few words on why to pick one, like `"Near the party"`.

The Lodging and Things To Do pages also draw a 3D map from `wedding_map.json`, once that file exists. Without it, or on a device that can't draw it, the pages show only the cards. An entry's `area` is the id of an area on the map. To mark an event or a thing to do on the map, give it a `place` like `[-100.5, 40.5]`, with the longitude first. If an event's exact place should stay private, give it an `area` instead, and the map only lists it inside that area. On Things To Do, the map leaves out an event that would cover something else. The area's `areaNote` is a line of text below that list. Give each entry on `hotels` and `things-to-do` an `id` too. The map on the other page uses it to link to the entry's card, like `/ellie/things-to-do?open=museum`.

On `faqs`, each heading is a topic with its own round button, so keep it short. Next to the `heading`, an `icon` can be `travel`, `clothes`, `car` or `rsvp`. Each question needs a `title` and `details`. An `address` adds a Directions button, and a `link` adds a button to a website or to a page on this site, such as `/ellie/rsvp`. To link straight to a question, give it an `id` like `"ride"` and use `/ellie/faqs?open=ride`. The `details` can also link to pages on this site, like `Join us for the [party](/ellie/schedule?open=party)!`.

On `schedule`, `things-to-do` and `faqs`, an `app` shows a phone app and its store badges. It needs a `title`, a `subtitle`, a square `photo`, and its `appStore` and `googlePlay` links.

To show something to only some guests, add `"private": true` to its entry and set `WEDDING_PRIVATE_PASSWORD` in `.env`. Guests who log in with that password see the whole site plus the private entries, and the API leaves those entries out for everyone else. If any of those are `schedule` events, these guests also get a gold rose marked "Family" on every page, and the Home page has a button for each event still to come after "You're also invited to our", until their party has answered the whole RSVP. It opens that event on the Schedule, so give each one an `id` and pick titles that fit there. It stays off while it's unset or the same as another wedding password, and the API needs a restart after a change. A guest who already logged in with the regular password sees the private entries after opening a link that ends in this password, like `/ellie#<password>`. Photos aren't filtered, so give a private entry's photo a name nobody would guess.

If those guests need a different answer from everyone else, add a `privateVersion` to the regular entry, with only the parts that change, like `"privateVersion": { "details": "<their answer>" }`. They see it in place of the regular one, and the API leaves it out for everyone else.

## Wedding map
`api/wedding_map.json` also stays out of git. It's a GeoJSON file, and the API only sends it to someone who is logged in. Guests' phones never contact a map company. Each feature has a `kind`:
- `area` is a place to stay, with an `id`
- `park`, `water`, `airport`, `runway`, `street`, `main` and `highway` draw the city
- `building` is a 3D building, with a `height` in meters
- `terminal` is the point where the routes from the airport start. The map needs one. An optional `name`, such as the airport's code, goes in labels like "~20 min from ABC".

The page credits OpenStreetMap, so get the data from there.

## Wedding photos
Put photos in an `api/wedding_photos/` folder, which also stays out of git. File names can use letters, numbers, `-` and `_`, and must end in `.jpg`, `.jpeg`, `.png`, `.webp` or `.gif`. Shrink photos to about 1600 pixels on the long side and strip their location data before uploading. Browsers keep each photo for a day, so give a changed photo a new file name. The API only sends photos to someone who is logged in.

The `photos` list in `wedding_content.json` fills the wall of photos that drifts along the top of the Home page, together with the cover photo and in a new order on each visit. Each needs its `width` and `height` in pixels, so nothing gets cropped. A `small` copy, about 660 pixels wide or 880 tall, keeps the wall quick to load, and the full photo loads when a guest opens it. An optional `caption` describes the photo to screen readers.

An entry on `schedule` or `things-to-do` can show a wide photo with `"photo": "<file name>"`, using a file from the same folder. About 1280 by 720 pixels is plenty. Phones crop it to a strip from the middle, so on `schedule` a photo with a face near the top can have `"photoPosition": "top"`. On `things-to-do`, the middle of the photo also fills the place's round button and its pin on the map.

## Wedding RSVPs
Copy `wedding_guests.example.json` to `wedding_guests.json` and list each party with its guests. It also stays out of git. Saved answers are keyed by the party and guest ids, so don't change an id once guests have responded. List any other full names a guest might type, such as a maiden name or an unusual nickname, in `"aliases"`. The admin page gives a first name alone there, like `"Alexandra"` for Alex, the guest's last name. A name that matches guests in more than one party finds none of them, so keep names unique across parties. If nobody has the exact name a guest types, titles, middle names and suffixes like "Jr." are ignored, and then common nicknames and spellings count too, like Matt for Matthew. Each of these only works if it finds just one party, and the first names are in `db/firstNames.js`. A guest listed by a first name alone, or with an empty `"name"`, can't RSVP until the admin page fills in the rest. The RSVP page shows "Coming soon" until this file exists.

Before submitting, anyone attending checks a box that promises no gifts. To leave it out for a party, add `"skipNoGifts": true` next to its `id`.

Anyone with the guest password can look up any party, so the RSVP page only says whether a note or dietary preferences are saved, not what they say. Leaving one blank keeps what's saved. The page only sends the answers a guest changed, so a page left open on one phone doesn't undo a newer RSVP from another.

The first guest found by name in a browser is remembered there for 120 days, in a `wedding_guest` cookie with their guest id. The Home page greets them by name and the RSVP page opens their own invitation, even after they RSVP for someone else. "Not you?" clears it. It only saves typing and proves nothing, so don't use it to show anything private.

The RSVP asks who is coming to the wedding itself, so add `"main": true` to that event's `schedule` entry to show its name, date and place there. To ask for a separate answer to another event, give its entry an id, like `"rsvp": "welcome-drinks"`. Only guests who can see the entry are asked, and the answers show on the admin page and in the report. Guests who already responded are asked about a new event when they come back. Don't change the id once guests have responded. On the Schedule, these events link to the RSVP until the guest's party has replied, and an event with neither says "No RSVP needed".

Before adding the guest list on a server, create the RSVP tables once. From `/api/db` directory:

```sh
sqlite3 var/personal_website.sqlite3 < sql/update_nov_8_2026.sql
sqlite3 var/personal_website.sqlite3 < sql/update_dec_29_2026.sql
sqlite3 var/personal_website.sqlite3 < sql/update_dec_30_2026.sql
sqlite3 var/personal_website.sqlite3 < sql/update_dec_30_2026_roses.sql
```

To see the responses, run `npm run rsvp-report` from `/api` directory. Add `-- --csv` for a spreadsheet.

The responses are also at `/ellie/admin`, behind its own password. Set `WEDDING_ADMIN_PASSWORD` in `.env` to turn that page on. It stays off while it's unset or the same as `WEDDING_PASSWORD`. Restart the API after changing either password. A login there lasts a year. Until then, the wedding pages show an extra button in the top left corner that opens the admin page. There's no log out button, but changing the password ends every login. The admin page can also copy the link that shows a guest the private entries.

That page can show just the parties that haven't answered, and lists everyone's dietary needs together. It can also add, rename, move and remove guests, edit their nicknames, and set or clear their answer to each event. A guest needs an answer for the wedding itself before the other events, and clearing it clears the rest. Each change rewrites `wedding_guests.json`, so once the site is live, make changes there or start from the server's current copy. A guest who moves to another party keeps their answer. Removing a guest deletes it.

## Roses
Once a party has responded, a small game on its own card under the RSVP lets guests tap to send as many roses as they like, earn ranks and see a leaderboard. The ranks are in `client/src/wedding/roseRanks.js`. Now and then the button turns blue (about 1 rose in 50, worth 10) or gold (about 1 in 200, worth 50), and stays that way until the next tap sends it.

Roses are anonymous unless a guest chooses to show their name. Any guest can look up any other, so each browser's roses are counted under a random id in a `wedding_roses` cookie, and the guest's id is only saved with them while their name shows. Showing or hiding it covers their roses from every device. Someone could still look up another guest and send roses in their name. To make one guest's roses anonymous, run `UPDATE rose_senders SET guestid = NULL WHERE guestid = '<guest id>';` on the database. To start over, run `DELETE FROM rose_senders;`.

If the `rose_senders` table is missing or the API can't be reached, the RSVP page leaves the game out.

## Song requests
Each party with someone attending can ask for up to 5 songs when they RSVP, with suggestions from Spotify as they type. This needs an app from the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), whose owner must have Spotify Premium. Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `.env` and restart the API. Without them, or while Spotify is down, guests can still type a song themselves.

Spotify's terms don't allow keeping song details, so a picked song is saved as only its link, and its title is looked up when it's shown. Once the songs are no longer needed, clear them by running `UPDATE rsvp_parties SET song = NULL;` on the database. The terms also don't allow giving song details to AI tools, so the tests use made-up songs.

Wherever songs are shown, Spotify's rules also ask for:
- the Spotify logo nearby, and a link to each song on Spotify
- the green logo only on pure white or black, and the plain black or white one anywhere else
- nothing on top of the album covers or the player
- the terms and privacy notes under the suggestions, which guests agree to by using the search

## Test
From `/api` directory:

```sh
npm test
```

## Run
From `/api` directory:

```sh
pm2 start "npm run start" --name "api"
```