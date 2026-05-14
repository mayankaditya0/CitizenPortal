'use client';

import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Chip,
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import EditIcon from '@mui/icons-material/Edit';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import WaterIcon from '@mui/icons-material/Water';
import BadgeIcon from '@mui/icons-material/Badge';
import LightIcon from '@mui/icons-material/Light';
import ReportIcon from '@mui/icons-material/Report';
import HelpIcon from '@mui/icons-material/Help';
import ElderlyIcon from '@mui/icons-material/Elderly';
import FavoriteIcon from '@mui/icons-material/Favorite';
import HouseIcon from '@mui/icons-material/House';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const serviceTypes = [
  {
    id: 'new-ration-card',
    en: 'New Ration Card',
    hi: 'नया राशन कार्ड',
    descEn: 'Apply for a new ration card for your family',
    descHi: 'अपने परिवार के लिए नया राशन कार्ड बनवाएं',
    color: '#1565c0',
    icon: CreditCardIcon,
  },
  {
    id: 'ration-card-update',
    en: 'Ration Card Name Add/Remove',
    hi: 'राशन कार्ड नाम काटना जोड़ना',
    descEn: 'Add or remove a member from existing ration card',
    descHi: 'मौजूदा राशन कार्ड में सदस्य जोड़ें या हटाएं',
    color: '#6a1b9a',
    icon: EditIcon,
  },
  {
    id: 'ayushman-card',
    en: 'Ayushman Card',
    hi: 'आयुष्मान कार्ड',
    descEn: 'Apply for Ayushman Bharat health card',
    descHi: 'आयुष्मान भारत स्वास्थ्य कार्ड के लिए आवेदन करें',
    color: '#2e7d32',
    icon: HealthAndSafetyIcon,
  },
  {
    id: 'sanitation',
    en: 'Sanitation / Cleanliness',
    hi: 'सफाई व्यवस्था',
    descEn: 'Report sanitation or cleanliness issues in your area',
    descHi: 'अपने क्षेत्र में सफाई संबंधी समस्या दर्ज करें',
    color: '#e65100',
    icon: CleaningServicesIcon,
  },
  {
    id: 'drainage',
    en: 'Drainage System',
    hi: 'नाली व्यवस्था',
    descEn: 'Report drainage or sewage problems',
    descHi: 'नाली या सीवेज की समस्या दर्ज करें',
    color: '#00695c',
    icon: WaterIcon,
  },
  {
    id: 'labour-card',
    en: 'Labour Card',
    hi: 'मजदूर कार्ड',
    descEn: 'Apply for a labour / shramik card',
    descHi: 'मजदूर / श्रमिक कार्ड के लिए आवेदन करें',
    color: '#4527a0',
    icon: BadgeIcon,
  },
  {
    id: 'street-light',
    en: 'Street Light Complaint',
    hi: 'स्ट्रीट लाइट कंप्लेंट',
    descEn: 'Report a broken or missing street light',
    descHi: 'टूटी हुई या गुम स्ट्रीट लाइट की शिकायत करें',
    color: '#f57f17',
    icon: LightIcon,
  },
  {
    id: 'complaint',
    en: 'Complaint',
    hi: 'शिकायत',
    descEn: 'File a general complaint with the local authority',
    descHi: 'स्थानीय प्रशासन को सामान्य शिकायत दर्ज करें',
    color: '#b71c1c',
    icon: ReportIcon,
  },
  {
    id: 'other',
    en: 'Other Problem',
    hi: 'अन्य समस्या',
    descEn: 'Report any other civic issue not listed above',
    descHi: 'ऊपर सूचीबद्ध नहीं की गई कोई अन्य समस्या दर्ज करें',
    color: '#37474f',
    icon: HelpIcon,
  },
  {
    id: 'old-age-pension',
    en: 'Old Age Pension (वृद्धा पेंशन)',
    hi: 'वृद्धा पेंशन',
    descEn: 'Apply for old age pension scheme',
    descHi: 'वृद्धावस्था पेंशन योजना के लिए आवेदन करें',
    color: '#4e342e',
    icon: ElderlyIcon,
  },
  {
    id: 'widow-pension',
    en: 'Widow Pension (विधवा पेंशन)',
    hi: 'विधवा पेंशन',
    descEn: 'Apply for widow pension scheme',
    descHi: 'विधवा पेंशन योजना के लिए आवेदन करें',
    color: '#880e4f',
    icon: FavoriteIcon,
  },
  {
    id: 'pm-awas-yojana',
    en: 'PM Awas Yojana',
    hi: 'प्रधानमंत्री आवास योजना',
    descEn: 'Apply for Pradhan Mantri Awas Yojana housing scheme',
    descHi: 'प्रधानमंत्री आवास योजना के लिए आवेदन करें',
    color: '#1a237e',
    icon: HouseIcon,
  },
  {
    id: 'girl-death-assistance',
    en: 'Girl Death Assistance ₹2000',
    hi: 'मृत्यु पश्चात लड़की सहयोग राशि',
    descEn: 'Apply for ₹2000 assistance from corporation after death of a girl',
    descHi: 'लड़की की मृत्यु के बाद निगम से ₹2000 सहयोग राशि के लिए आवेदन करें',
    color: '#006064',
    icon: VolunteerActivismIcon,
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const router = useRouter();
  const firstName = user?.displayName?.split(' ')[0] || 'there';

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        {lang === 'en' ? `Hello, ${firstName} 👋` : `नमस्ते, ${firstName} 👋`}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {lang === 'en'
          ? 'Select a service below to submit your request.'
          : 'अपनी समस्या दर्ज करने के लिए नीचे एक सेवा चुनें।'}
      </Typography>

      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        {lang === 'en' ? 'Available Services' : 'उपलब्ध सेवाएं'}
      </Typography>

      <Grid container spacing={3}>
        {serviceTypes.map((service) => {
          const Icon = service.icon;
          return (
            <Grid key={service.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardActionArea
                  onClick={() => router.push(`/forms?type=${service.id}`)}
                  sx={{ height: '100%' }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        bgcolor: service.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                      }}
                    >
                      <Icon sx={{ color: '#fff' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.3 }} gutterBottom>
                      {lang === 'en' ? service.en : service.hi}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {lang === 'en' ? service.descEn : service.descHi}
                    </Typography>
                    <Chip
                      icon={<ArrowForwardIcon />}
                      label={lang === 'en' ? 'Apply / Report' : 'आवेदन करें'}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
