import PropTypes from "prop-types";
import PrivacyNotes from "../shared/PrivacyNotes.jsx";
import SpotifyTerms from "../shared/SpotifyTerms.jsx";

export default function SongTerms({ children }) {
  return (
    // Keeps focus in the search box, so the suggestions stay open.
    <div onMouseDown={(event) => event.preventDefault()}>
      <SpotifyTerms
        owner="By using this song search, you agree to these terms. Ellie and Mark run it and are responsible for it."
        privacy={
          <PrivacyNotes
            privacy="These notes cover how the song search uses your information. What you type goes through our server
              to Spotify, without your name. Songs you pick are saved with your RSVP. Ellie and Mark can see them, and
              so can anyone who opens your RSVP on this site. Our server looks them up on Spotify to show them, also
              without your name. Our server's logs include your internet address. Album covers and the player load from
              Spotify, so Spotify sees your internet address too."
            cookies="This site uses cookies to keep you logged in, and to remember who you are, what you last looked at
              and dark mode. If you press play, Spotify and its partners may set their own cookies to gather information
              about your browsing."
            contact="Reach out to Ellie or Mark by phone, text or email."
          />
        }
      >
        {children}
      </SpotifyTerms>
    </div>
  );
}

SongTerms.propTypes = {
  children: PropTypes.node,
};
