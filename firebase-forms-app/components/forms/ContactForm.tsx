'use client';

import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  MenuItem,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import { saveFormData } from '@/lib/database';

const SUBJECTS = ['General Inquiry', 'Technical Support', 'Billing', 'Partnership', 'Other'];

interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export default function ContactForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    if (!user) return;
    setError('');
    setSuccess(false);
    try {
      await saveFormData(user.uid, 'contact', data);
      setSuccess(true);
      reset();
      onSuccess?.();
    } catch {
      setError('Failed to submit. Please try again.');
    }
  };

  return (
    <Card sx={{ mb: 4 }}>
      <CardHeader title="Contact Form" subheader="Fill in your contact details and message" />
      <CardContent>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
            Message submitted successfully!
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="First name"
                fullWidth
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
                {...register('firstName', { required: 'First name is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Last name"
                fullWidth
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
                {...register('lastName', { required: 'Last name is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Email address"
                type="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Enter a valid email' },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Phone number"
                type="tel"
                fullWidth
                {...register('phone')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                label="Subject"
                fullWidth
                defaultValue=""
                error={!!errors.subject}
                helperText={errors.subject?.message}
                {...register('subject', { required: 'Please select a subject' })}
              >
                {SUBJECTS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Message"
                multiline
                rows={4}
                fullWidth
                error={!!errors.message}
                helperText={errors.message?.message}
                {...register('message', {
                  required: 'Message is required',
                  minLength: { value: 10, message: 'At least 10 characters' },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}
              >
                {isSubmitting ? 'Submitting…' : 'Submit'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}
