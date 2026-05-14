'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Divider,
  Alert,
  Link as MuiLink,
  CircularProgress,
} from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useForm } from 'react-hook-form';
import NextLink from 'next/link';
import { loginWithEmail, loginWithGoogle } from '@/lib/auth';
import { useAuth } from '@/context/AuthContext';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { demoLogin, demoAdminLogin } = useAuth();
  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleDemoLogin = () => { demoLogin(); router.push('/dashboard'); };
  const handleDemoAdminLogin = () => { demoAdminLogin(); router.push('/admin'); };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>();

  const onSubmit = async ({ email, password }: LoginForm) => {
    setError('');
    try {
      await loginWithEmail(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to your account
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Enter a valid email' },
                })}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', { required: 'Password is required' })}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 2.5 }}>or</Divider>

          {/* Demo login — remove once Firebase is configured */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={handleDemoLogin}
            startIcon={<PlayCircleIcon />}
            color="success"
            sx={{ mb: 1.5 }}
          >
            Demo Login (No Firebase needed)
          </Button>

          <Button
            variant="outlined"
            size="large"
            fullWidth
            onClick={handleDemoAdminLogin}
            startIcon={<AdminPanelSettingsIcon />}
            color="warning"
            sx={{ mb: 1.5 }}
          >
            Demo Admin Login
          </Button>

          <Button
            variant="outlined"
            size="large"
            fullWidth
            onClick={handleGoogle}
            disabled={googleLoading}
            startIcon={googleLoading ? <CircularProgress size={18} /> : <GoogleIcon />}
          >
            Continue with Google
          </Button>

          <Typography variant="body2" align="center" sx={{ mt: 3 }}>
            Don&apos;t have an account?{' '}
            <MuiLink component={NextLink} href="/register" sx={{ fontWeight: 600 }}>
              Register
            </MuiLink>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
