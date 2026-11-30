import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FormCheckbox } from '../components/form/FormCheckbox';
import { FormTextField } from '../components/form/FormTextField';
import { ServerErrorAlert } from '../components/form/ServerErrorAlert';
import { applyServerErrors } from '../components/form/serverErrors';
import { useAuth } from './AuthContext';

const USERNAME_KEY = 'hr.login.username';

// APEX page 9999: both items are plain text fields of at most 100 characters without validations;
// the backend requires both (LoginRequest @NotBlank).
const schema = z.object({
  username: z.string().min(1, 'Username must have some value.').max(100),
  password: z.string().min(1, 'Password must have some value.').max(100),
  remember: z.boolean(),
});
type LoginForm = z.infer<typeof schema>;

/** Page 9999 "HR APP - Log In". "Remember username" keeps the lower-cased name in local storage (DISCOVERY S9). */
export default function LoginPage() {
  const { status, login, sessionExpired } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const remembered = window.localStorage.getItem(USERNAME_KEY) ?? '';
  const form = useForm<LoginForm>({
    resolver: zodResolver(schema),
    defaultValues: { username: remembered, password: '', remember: remembered !== '' },
  });

  if (status === 'authenticated') {
    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/'} replace />;
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    if (values.remember) window.localStorage.setItem(USERNAME_KEY, values.username.toLowerCase());
    else window.localStorage.removeItem(USERNAME_KEY);
    try {
      await login(values.username, values.password);
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError));
    }
  });

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.100', p: 2 }}>
      <Paper component="form" onSubmit={onSubmit} noValidate sx={{ p: 4, width: '100%', maxWidth: 400 }} aria-label="Log In">
        <Stack spacing={2}>
          <Typography component="h1" variant="h5" align="center">
            HR APP
          </Typography>
          {sessionExpired && !serverError && <Alert severity="info">Your session has ended. Please sign in again.</Alert>}
          <ServerErrorAlert message={serverError} />
          <FormTextField control={form.control} name="username" label="Username" autoComplete="username" autoFocus inputProps={{ maxLength: 100 }} />
          <FormTextField control={form.control} name="password" label="Password" type="password" autoComplete="current-password" inputProps={{ maxLength: 100 }} />
          <FormCheckbox control={form.control} name="remember" label="Remember username" />
          <Button type="submit" variant="contained" disabled={form.formState.isSubmitting}>
            Sign In
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
