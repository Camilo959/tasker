import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { PasswordField } from "../../components/auth/PasswordField";
import { MainLayout } from "../../components/layout/MainLayout";
import { useAuth } from "../../auth/useAuth";
import { apiService } from "../../services/api.service";
import {
  PASSWORD_HELPER_TEXT,
  validateNewPassword,
} from "../../utils/password.utils";

const EMPTY_FORM = { currentPassword: "", newPassword: "", confirmation: "" };

export default function Settings() {
  const { user, login } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);

    const problem = form.currentPassword
      ? validateNewPassword(form.newPassword, form.confirmation)
      : "Current password is required";
    setError(problem);
    if (problem) return;

    setLoading(true);
    try {
      const session = await apiService.changePassword(
        form.currentPassword,
        form.newPassword
      );
      // El token anterior ya no es válido
      login(session.token, session.user);
      setForm(EMPTY_FORM);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error changing password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <Container maxWidth="md">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Settings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.name} · {user?.email}
          </Typography>
        </Box>

        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  Change password
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Your sessions on other devices will be closed
                </Typography>
              </Box>

              <PasswordField
                label="Current password"
                name="currentPassword"
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={handleChange}
              />
              <PasswordField
                label="New password"
                name="newPassword"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={handleChange}
                helperText={PASSWORD_HELPER_TEXT}
              />
              <PasswordField
                label="Confirm new password"
                name="confirmation"
                autoComplete="new-password"
                value={form.confirmation}
                onChange={handleChange}
              />

              {error && (
                <Alert severity="error" onClose={() => setError("")}>
                  {error}
                </Alert>
              )}
              {saved && <Alert severity="success">Password changed</Alert>}

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? "Saving..." : "Change password"}
                </Button>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </MainLayout>
  );
}
