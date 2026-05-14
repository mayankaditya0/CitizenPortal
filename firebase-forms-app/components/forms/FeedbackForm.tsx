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
  Rating,
  Typography,
  FormHelperText,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import { saveFormData } from '@/lib/database';

interface FeedbackFormData {
  title: string;
  rating: number;
  pros: string;
  cons: string;
  suggestion: string;
}

export default function FeedbackForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormData>({ defaultValues: { rating: 0 } });

  const onSubmit = async (data: FeedbackFormData) => {
    if (!user) return;
    setError('');
    setSuccess(false);
    try {
      await saveFormData(user.uid, 'feedback', data);
      setSuccess(true);
      reset();
      onSuccess?.();
    } catch {
      setError('Failed to submit. Please try again.');
    }
  };

  return (
    <Card sx={{ mb: 4 }}>
      <CardHeader title="Feedback Form" subheader="Share your experience with us" />
      <CardContent>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
            Feedback submitted successfully!
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Title / Topic"
                fullWidth
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register('title', { required: 'Title is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography component="legend" variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Overall Rating *
              </Typography>
              <Controller
                name="rating"
                control={control}
                rules={{ validate: (v) => v > 0 || 'Please provide a rating' }}
                render={({ field }) => (
                  <Box>
                    <Rating
                      {...field}
                      size="large"
                      onChange={(_, v) => field.onChange(v ?? 0)}
                    />
                    {errors.rating && (
                      <FormHelperText error>{errors.rating.message}</FormHelperText>
                    )}
                  </Box>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="What did you like? (Pros)"
                multiline
                rows={3}
                fullWidth
                {...register('pros')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="What could be improved? (Cons)"
                multiline
                rows={3}
                fullWidth
                {...register('cons')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Suggestions"
                multiline
                rows={3}
                fullWidth
                {...register('suggestion')}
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
                {isSubmitting ? 'Submitting…' : 'Submit Feedback'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}
