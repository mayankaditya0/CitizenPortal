'use client';

import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import FormsPageContent from './FormsPageContent';

export default function FormsPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      }
    >
      <FormsPageContent />
    </Suspense>
  );
}
