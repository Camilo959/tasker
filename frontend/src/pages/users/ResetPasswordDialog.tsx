import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { PasswordField } from "../../components/auth/PasswordField";
import { apiService } from "../../services/api.service";
import {
  PASSWORD_HELPER_TEXT,
  validateNewPassword,
} from "../../utils/password.utils";

interface Props {
  userId: number;
  userName: string;
  onClose: () => void;
  onDone: () => void;
}

export function ResetPasswordDialog({
  userId,
  userName,
  onClose,
  onDone,
}: Props) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const problem = validateNewPassword(password, confirmation);
    setError(problem);
    if (problem) return;

    setLoading(true);
    try {
      await apiService.resetUserPassword(userId, password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error resetting password");
      setLoading(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Reset password</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography variant="body2">
              {userName} will be signed out and will need the new password to log
              in.
            </Typography>
            <PasswordField
              label="New password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText={PASSWORD_HELPER_TEXT}
            />
            <PasswordField
              label="Confirm new password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
            />
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? "Saving..." : "Reset password"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
