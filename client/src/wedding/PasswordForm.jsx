import { useState } from "react";
import PropTypes from "prop-types";
import { Alert, Box, Button, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { smoothScrollTo } from "../shared/util/scroll.js";

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    // Room between the button and a phone's keyboard.
    scrollMarginBottom: "32px",
  },
};

// The site has two passwords, so a hidden username keeps password managers from saving one over the other.
export default function PasswordForm({ username, submitting, error, onSubmit }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const visibilityLabel = showPassword ? "Hide password" : "Show password";

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(password);
  };

  // On a page this short, an iPhone can leave the form behind the keyboard it opens.
  const showAboveKeyboard = ({ currentTarget }) => {
    window.visualViewport.addEventListener(
      "resize",
      () => smoothScrollTo(currentTarget, "nearest"),
      { once: true },
    );
  };

  return (
    <Box component="form" sx={styles.form} onSubmit={handleSubmit} onClick={showAboveKeyboard}>
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      {error ? <Alert severity="error">{error}</Alert> : null}
      <TextField
        autoFocus
        fullWidth
        type={showPassword ? "text" : "password"}
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        slotProps={{
          // Showing the password makes this a normal text field, where phones add capitals and corrections.
          htmlInput: { autoCapitalize: "none", autoCorrect: "off", spellCheck: false },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title={visibilityLabel} arrow>
                  <IconButton
                    type="button"
                    aria-label={visibilityLabel}
                    onClick={() => setShowPassword(!showPassword)}
                    onMouseDown={(event) => event.preventDefault()}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          },
        }}
      />
      <Button
        type="submit"
        variant="contained"
        color="secondary"
        disabled={submitting || !password}
      >
        Enter
      </Button>
    </Box>
  );
}

PasswordForm.propTypes = {
  username: PropTypes.string.isRequired,
  submitting: PropTypes.bool.isRequired,
  error: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
