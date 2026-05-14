'use client';

import { useSearchParams } from 'next/navigation';
import { Box, Typography, Tab, Tabs } from '@mui/material';
import { useState } from 'react';
import ServiceRequestForm, { ServiceType } from '@/components/forms/ServiceRequestForm';
import SubmissionsList from '@/components/forms/SubmissionsList';
import { useLanguage } from '@/context/LanguageContext';

const SERVICE_TYPES: ServiceType[] = [
  'new-ration-card',
  'ration-card-update',
  'ayushman-card',
  'sanitation',
  'drainage',
  'labour-card',
  'street-light',
  'complaint',
  'other',
  'old-age-pension',
  'widow-pension',
  'pm-awas-yojana',
  'girl-death-assistance',
];

const SERVICE_LABELS: Record<ServiceType, { en: string; hi: string }> = {
  'new-ration-card':    { en: 'New Ration Card',          hi: 'नया राशन कार्ड' },
  'ration-card-update': { en: 'Ration Card Update',       hi: 'राशन कार्ड अपडेट' },
  'ayushman-card':      { en: 'Ayushman Card',            hi: 'आयुष्मान कार्ड' },
  sanitation:           { en: 'Sanitation',               hi: 'सफाई व्यवस्था' },
  drainage:             { en: 'Drainage',                 hi: 'नाली व्यवस्था' },
  'labour-card':        { en: 'Labour Card',              hi: 'मजदूर कार्ड' },
  'street-light':       { en: 'Street Light',             hi: 'स्ट्रीट लाइट' },
  complaint:               { en: 'Complaint',             hi: 'शिकायत' },
  other:                   { en: 'Other',                 hi: 'अन्य समस्या' },
  'old-age-pension':       { en: 'Old Age Pension',       hi: 'वृद्धा पेंशन' },
  'widow-pension':         { en: 'Widow Pension',         hi: 'विधवा पेंशन' },
  'pm-awas-yojana':        { en: 'PM Awas Yojana',        hi: 'पीएम आवास योजना' },
  'girl-death-assistance': { en: 'Girl Death Assistance', hi: 'लड़की सहयोग राशि' },
};

export default function FormsPageContent() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const paramType = searchParams.get('type') as ServiceType | null;
  const initialType: ServiceType =
    paramType && SERVICE_TYPES.includes(paramType) ? paramType : 'new-ration-card';

  const [activeType, setActiveType] = useState<ServiceType>(initialType);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = () => setRefreshKey((k) => k + 1);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        {lang === 'en' ? 'Submit a Request' : 'अनुरोध सबमिट करें'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {lang === 'en'
          ? 'Select the service type from the tabs below and fill in the form.'
          : 'नीचे दिए गए टैब से सेवा प्रकार चुनें और फॉर्म भरें।'}
      </Typography>

      <Tabs
        value={activeType}
        onChange={(_, v) => setActiveType(v)}
        sx={{ mb: 3 }}
        variant="scrollable"
        scrollButtons="auto"
      >
        {SERVICE_TYPES.map((type) => (
          <Tab
            key={type}
            label={lang === 'en' ? SERVICE_LABELS[type].en : SERVICE_LABELS[type].hi}
            value={type}
          />
        ))}
      </Tabs>

      <ServiceRequestForm
        key={activeType}
        serviceType={activeType}
        onSuccess={handleSuccess}
      />

      <SubmissionsList key={refreshKey} formType={activeType} />
    </Box>
  );
}
