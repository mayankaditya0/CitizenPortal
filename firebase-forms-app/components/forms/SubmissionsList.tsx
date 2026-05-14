'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Collapse,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getFormEntries, deleteFormEntry } from '@/lib/database';

interface Submission {
  id: string;
  createdAt: number;
  [key: string]: unknown;
}

const HIDDEN_FIELDS = new Set(['id', 'createdAt', 'updatedAt', 'agreeToTerms']);

export default function SubmissionsList({ formType }: { formType: string }) {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getFormEntries(user.uid, formType)
      .then((data) => setSubmissions(data as Submission[]))
      .catch(() => setError('Failed to load submissions.'))
      .finally(() => setLoading(false));
  }, [user, formType]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteFormEntry(user.uid, formType, id);
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError('Failed to delete entry.');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        {lang === 'en' ? `Previous Submissions (${submissions.length})` : `पिछले अनुरोध (${submissions.length})`}
      </Typography>

      {submissions.length === 0 ? (
        <Alert severity="info">
          {lang === 'en' ? 'No submissions yet. Fill the form above to get started.' : 'अभी तक कोई अनुरोध नहीं। ऊपर फ़ॉर्म भरें।'}
        </Alert>
      ) : (
        submissions.map((sub) => (
          <Card key={sub.id} sx={{ mb: 2 }}>
            <CardContent sx={{ pb: '12px !important' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {String(sub.fullName || sub.firstName || sub.title || sub.name || `Entry #${sub.id.slice(-4)}`)}
                    {!sub.fullName && sub.lastName ? ` ${sub.lastName}` : ''}
                  </Typography>
                  <Chip
                    label={new Date(sub.createdAt).toLocaleString()}
                    size="small"
                    variant="outlined"
                    sx={{ mt: 0.5 }}
                  />
                </Box>
                <Box>
                  <Tooltip title={expanded === sub.id ? 'Collapse' : 'Expand'}>
                    <IconButton
                      size="small"
                      onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
                    >
                      {expanded === sub.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(sub.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Collapse in={expanded === sub.id}>
                <Box
                  sx={{
                    mt: 2,
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 1,
                  }}
                >
                  {Object.entries(sub)
                    .filter(([k]) => !HIDDEN_FIELDS.has(k))
                    .map(([key, val]) => (
                      <Box key={key}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ textTransform: 'capitalize' }}
                        >
                          {key.replace(/([A-Z])/g, ' $1')}
                        </Typography>
                        <Typography variant="body2">{String(val ?? '—')}</Typography>
                      </Box>
                    ))}
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}
