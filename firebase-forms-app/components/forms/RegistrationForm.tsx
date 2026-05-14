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
  FormControlLabel,
  Checkbox,
  FormHelperText,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import { saveFormData } from '@/lib/database';

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

interface RegistrationFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  agreeToTerms: boolean;
}

export default function RegistrationForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormData>();

  const onSubmit = async (data: RegistrationFormData) => {
    if (!user) return;
    setError('');
    setSuccess(false);
    try {
      await saveFormData(user.uid, 'registration', data);
      setSuccess(true);
      reset();
      onSuccess?.();
    } catch {
      setError('Failed to submit. Please try again.');
    }
  };

  return (
    <Card sx={{ mb: 4 }}>
      <CardHeader title="Registration Form" subheader="Complete your registration details" />
      <CardContent>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
            Registration submitted successfully!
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
                error={!!errors.phone}
                helperText={errors.phone?.message}
                {...register('phone', { required: 'Phone is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Date of birth"
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.dateOfBirth}
                helperText={errors.dateOfBirth?.message}
                {...register('dateOfBirth', { required: 'Date of birth is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Gender"
                fullWidth
                defaultValue=""
                error={!!errors.gender}
                helperText={errors.gender?.message}
                {...register('gender', { required: 'Please select gender' })}
              >
                {GENDERS.map((g) => (
                  <MenuItem key={g} value={g}>
                    {g}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Street address"
                fullWidth
                error={!!errors.address}
                helperText={errors.address?.message}
                {...register('address', { required: 'Address is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField label="City" fullWidth {...register('city')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="State / Province" fullWidth {...register('state')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField label="ZIP / Postal code" fullWidth {...register('zipCode')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="agreeToTerms"
                control={control}
                defaultValue={false}
                rules={{ validate: (v) => v || 'You must agree to the terms' }}
                render={({ field }) => (
                  <Box>
                    <FormControlLabel
                      control={<Checkbox {...field} checked={field.value} />}
                      label="I agree to the Terms and Conditions"
                    />
                    {errors.agreeToTerms && (
                      <FormHelperText error>{errors.agreeToTerms.message}</FormHelperText>
                    )}
                  </Box>
                )}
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
                {isSubmitting ? 'Registering…' : 'Register'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}
