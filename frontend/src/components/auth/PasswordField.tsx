import { useState } from "react";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import type { TextFieldProps } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

/** Campo de contraseña con botón para mostrarla. */
export const PasswordField = (props: TextFieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      fullWidth
      required
      {...props}
      type={visible ? "text" : "password"}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
                edge="end"
              >
                {visible ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};
