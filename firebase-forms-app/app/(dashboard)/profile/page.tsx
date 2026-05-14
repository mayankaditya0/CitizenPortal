'use client';

import {
  Box, Typography, Card, CardContent, Avatar,
  Divider, Button, Chip,
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const t = (lang: 'en' | 'hi', en: string, hi: string) => (lang === 'en' ? en : hi);

export default function ProfilePage() {
  const { user, role, demoLogout } = useAuth();
  const { lang } = useLanguage();
  const router = useRouter();

  const isDemo = user?.uid?.startsWith('demo-');

  const handleLogout = async () => {
    if (isDemo) {
      demoLogout();
    } else {
      try { await signOut(auth); } catch { /* ignore */ }
    }
    router.push('/login');
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        {t(lang, '👤 My Profile', '👤 मेरी प्रोफ़ाइल')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t(lang, 'Your account details and preferences.', 'आपके खाते की जानकारी।')}
      </Typography>

      <Card sx={{ maxWidth: 480 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Avatar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            {user?.photoURL ? (
              <Avatar src={user.photoURL} sx={{ width: 64, height: 64 }} />
            ) : (
              <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                <AccountCircleIcon sx={{ fontSize: 40 }} />
              </Avatar>
            )}
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {user?.displayName || t(lang, 'No name set', 'नाम नहीं है')}
              </Typography>
              <Chip
                icon={role === 'admin' ? <AdminPanelSettingsIcon /> : <PersonIcon />}
                label={role === 'admin' ? t(lang, 'Admin', 'एडमिन') : t(lang, 'User', 'यूजर')}
                size="small"
                color={role === 'admin' ? 'warning' : 'primary'}
                variant="outlined"
                sx={{ mt: 0.5 }}
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 2 }} />

          {/* Email */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <EmailIcon color="action" />
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t(lang, 'Email', 'ईमेल')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {user?.email || '—'}
              </Typography>
            </Box>
          </Box>

          {isDemo && (
            <Box sx={{ mb: 2, p: 1.5, bgcolor: 'warning.50', borderRadius: 1, border: '1px solid', borderColor: 'warning.200' }}>
              <Typography variant="caption" color="warning.dark">
                {t(lang,
                  '⚠️ You are using a demo account. Data is stored in memory only and will reset on page refresh.',
                  '⚠️ आप डेमो अकाउंट उपयोग कर रहे हैं। डेटा केवल मेमोरी में सहेजा जाता है और पेज रिफ्रेश होने पर रीसेट हो जाएगा।'
                )}
              </Typography>
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            fullWidth
          >
            {t(lang, 'Sign Out', 'साइन आउट')}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
