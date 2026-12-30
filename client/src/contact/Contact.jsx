import { useEffect } from 'react';
import { Typography, Tooltip, Chip, Avatar, Box } from '@mui/material';
import contactCoverPhoto from '../static/photos/spike_photo.webp';
import linkedinLogo from '../static/logos/linkedin_logo.svg';
import gmailLogo from '../static/logos/gmail_logo.svg';
import InteractionCard from '../shared/InteractionCard.jsx';

const emailLink = `mailto:mark@fonte.com`;
const linkedinLink = `https://linkedin.com/in/mark-fonte/`;

const styles = {
  root: {
    minHeight: '70vh',
  },
  title: {
    marginBottom: '16px',
  },
  subtitle: {
    margin: '16px',
  },
  buttonDefault: {
    margin: '8px',
  },
  contactImage: {
    height: '400px',
    maxWidth: '100%',
    aspectRatio: '3 / 4',
  },
};

export default function Contact() {
  useEffect(() => {
    document.title = 'Contact | Mark Fonte';

    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = 'https://mark.fonte.com/contact';
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <Box sx={styles.root}>
      <Typography sx={styles.title} variant="h6">
        Let&#39;s get in touch
      </Typography>
      <Typography sx={styles.subtitle} variant="subtitle1">
        My inbox is always open!
      </Typography>
      <Box>
        <Tooltip
          arrow
          placement="top"
          title="Email me: mark@fonte.com">
          <Chip
            sx={styles.buttonDefault}
            key='Email chip'
            avatar={<Avatar alt="Gmail logo" src={gmailLogo + ""} />}
            label='Email'
            variant='outlined'
            component="a"
            href={emailLink}
            clickable />
        </Tooltip>
        <Tooltip
          arrow
          placement="top"
          title="See my LinkedIn">
          <Chip
            sx={styles.buttonDefault}
            key='LinkedIn chip'
            avatar={<Avatar alt="LinkedIn logo" src={linkedinLogo + ""} />}
            label='LinkedIn'
            variant='outlined'
            component="a"
            href={linkedinLink}
            target="_blank"
            rel="noreferrer"
            clickable />
        </Tooltip>
      </Box>
      <br /> <br />
      <img
        src={contactCoverPhoto}
        style={styles.contactImage}
        title="Contact page cover photo"
        alt="Contact page cover photo"
      />
      <br />
      <Typography variant="caption">
        <i>liking this page makes Spike happy!</i>
      </Typography>
      <br /> <br /> <br />
      <InteractionCard likeType="page" likeName="contact" />
    </Box>
  );
};
