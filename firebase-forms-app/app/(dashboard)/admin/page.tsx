'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box, Typography, Grid, Card, CardContent, Alert,
  CircularProgress, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, IconButton, Tooltip, Collapse, Chip,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import TodayIcon from '@mui/icons-material/Today';
import CategoryIcon from '@mui/icons-material/Category';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getAdminSubmissions, AdminSubmission } from '@/lib/database';

const SERVICE_LABELS: Record<string, { en: string; hi: string }> = {
  'new-ration-card':       { en: 'New Ration Card',        hi: 'नया राशन कार्ड' },
  'ration-card-update':    { en: 'Ration Card Update',     hi: 'राशन कार्ड अपडेट' },
  'ayushman-card':         { en: 'Ayushman Card',          hi: 'आयुष्मान कार्ड' },
  sanitation:              { en: 'Sanitation',             hi: 'सफाई व्यवस्था' },
  drainage:                { en: 'Drainage System',        hi: 'नाली व्यवस्था' },
  'labour-card':           { en: 'Labour Card',            hi: 'मजदूर कार्ड' },
  'street-light':          { en: 'Street Light',           hi: 'स्ट्रीट लाइट' },
  complaint:               { en: 'Complaint',              hi: 'शिकायत' },
  other:                   { en: 'Other',                  hi: 'अन्य समस्या' },
  'old-age-pension':       { en: 'Old Age Pension',        hi: 'वृद्धा पेंशन' },
  'widow-pension':         { en: 'Widow Pension',          hi: 'विधवा पेंशन' },
  'pm-awas-yojana':        { en: 'PM Awas Yojana',         hi: 'पीएम आवास योजना' },
  'girl-death-assistance': { en: 'Girl Death Assistance',  hi: 'लड़की सहयोग राशि' },
};

const HIDDEN_KEYS = new Set(['id', 'formType', 'submittedBy', 'createdAt', 'updatedAt', 'lang', 'serviceType']);

const t = (lang: 'en' | 'hi', en: string, hi: string) => (lang === 'en' ? en : hi);

const serviceLabel = (type: string, lang: 'en' | 'hi') =>
  SERVICE_LABELS[type]?.[lang] ?? type;

function StatCard({
  icon, value, label, color,
}: {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  color: string;
}) {
  return (
    <Card>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const { user, role } = useAuth();
  const { lang } = useLanguage();
  const router = useRouter();

  const [submissions, setSubmissions] = useState<AdminSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  // Role guard
  useEffect(() => {
    if (role !== null && role !== 'admin') {
      const timer = setTimeout(() => router.push('/dashboard'), 2000);
      return () => clearTimeout(timer);
    }
  }, [role, router]);

  // Fetch all submissions
  useEffect(() => {
    if (!user || role !== 'admin') return;
    setLoading(true);
    getAdminSubmissions(user.uid)
      .then(setSubmissions)
      .catch(() => setError(t(lang, 'Failed to load submissions.', 'डेटा लोड करने में विफल।')))
      .finally(() => setLoading(false));
  }, [user, role, lang]);

  if (role !== null && role !== 'admin') {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">
          {t(lang, 'Access denied. Admins only. Redirecting…', 'पहुंच अस्वीकृत। केवल एडमिन। पुनर्निर्देशित हो रहे हैं…')}
        </Alert>
      </Box>
    );
  }

  // Stats
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayCount = submissions.filter(s => s.createdAt >= todayStart.getTime()).length;
  const activeTypes = new Set(submissions.map(s => s.formType)).size;

  // Filtered list
  const filtered = submissions.filter(s => {
    const matchType = filterType === 'all' || s.formType === filterType;
    const term = search.toLowerCase();
    const matchSearch = !term
      || String(s.fullName ?? '').toLowerCase().includes(term)
      || String(s.mobile ?? '').includes(term)
      || String(s.address ?? '').toLowerCase().includes(term);
    return matchType && matchSearch;
  });

  return (
    <Box>
      {/* Header */}
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        {t(lang, '🛡️ Admin Dashboard', '🛡️ एडमिन डैशबोर्ड')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t(lang, 'All citizen service submissions across all categories.', 'सभी श्रेणियों के नागरिक सेवा अनुरोध।')}
      </Typography>

      {/* Stat cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<AssignmentIcon sx={{ color: '#fff' }} />} value={submissions.length}
            label={t(lang, 'Total Submissions', 'कुल अनुरोध')} color="#1565c0" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<TodayIcon sx={{ color: '#fff' }} />} value={todayCount}
            label={t(lang, "Today's Submissions", 'आज के अनुरोध')} color="#2e7d32" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<CheckCircleIcon sx={{ color: '#fff' }} />} value={submissions.length}
            label={t(lang, 'Received', 'प्राप्त')} color="#e65100" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon={<CategoryIcon sx={{ color: '#fff' }} />} value={activeTypes}
            label={t(lang, 'Active Service Types', 'सक्रिय सेवा प्रकार')} color="#6a1b9a" />
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={t(lang, 'Service Type', 'सेवा प्रकार')}
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <MenuItem value="all">{t(lang, 'All Services', 'सभी सेवाएं')}</MenuItem>
                {Object.entries(SERVICE_LABELS).map(([id, lbl]) => (
                  <MenuItem key={id} value={id}>{lang === 'en' ? lbl.en : lbl.hi}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth
                size="small"
                label={t(lang, 'Search by name or mobile', 'नाम या मोबाइल से खोजें')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterAltOffIcon />}
                onClick={() => { setFilterType('all'); setSearch(''); }}
              >
                {t(lang, 'Clear', 'साफ करें')}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : filtered.length === 0 ? (
        <Alert severity="info">
          {t(lang, 'No submissions found matching your filters.', 'आपके फ़िल्टर से कोई अनुरोध नहीं मिला।')}
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', t(lang,'Name','नाम'), t(lang,'Mobile','मोबाइल'), t(lang,'Service Type','सेवा प्रकार'), t(lang,'Address','पता'), t(lang,'Date & Time','तारीख'), ''].map((h, i) => (
                  <TableCell key={i} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((sub, idx) => (
                <>
                  <TableRow
                    key={sub.id}
                    hover
                    sx={{ cursor: 'pointer', bgcolor: expanded === sub.id ? 'action.selected' : 'inherit' }}
                  >
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{String(sub.fullName ?? '—')}</TableCell>
                    <TableCell>{String(sub.mobile ?? '—')}</TableCell>
                    <TableCell>
                      <Chip
                        label={serviceLabel(sub.formType, lang)}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {String(sub.address ?? '—')}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {new Date(sub.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                    </TableCell>
                    <TableCell>
                      <Tooltip title={expanded === sub.id ? t(lang,'Collapse','बंद करें') : t(lang,'View Details','विवरण देखें')}>
                        <IconButton size="small" onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}>
                          {expanded === sub.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>

                  {/* Expanded detail row */}
                  <TableRow key={`${sub.id}-detail`}>
                    <TableCell colSpan={7} sx={{ py: 0, border: 0 }}>
                      <Collapse in={expanded === sub.id}>
                        <Box sx={{
                          m: 1, p: 2, borderRadius: 1,
                          bgcolor: 'grey.50', border: '1px solid', borderColor: 'divider',
                          display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 1.5,
                        }}>
                          {Object.entries(sub)
                            .filter(([k]) => !HIDDEN_KEYS.has(k))
                            .map(([key, val]) => (
                              <Box key={key}>
                                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                  {key.replace(/([A-Z])/g, ' $1')}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {String(val ?? '—')}
                                </Typography>
                              </Box>
                            ))}
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
