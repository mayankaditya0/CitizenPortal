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
  Divider,
  Typography,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { saveFormData } from '@/lib/database';

export type ServiceType =
  | 'new-ration-card'
  | 'ration-card-update'
  | 'ayushman-card'
  | 'sanitation'
  | 'drainage'
  | 'labour-card'
  | 'street-light'
  | 'complaint'
  | 'other'
  | 'old-age-pension'
  | 'widow-pension'
  | 'pm-awas-yojana'
  | 'girl-death-assistance';

const SERVICE_LABELS: Record<ServiceType, { en: string; hi: string }> = {
  'new-ration-card':       { en: 'New Ration Card',                   hi: 'नया राशन कार्ड' },
  'ration-card-update':    { en: 'Ration Card Name Add / Remove',     hi: 'राशन कार्ड नाम काटना जोड़ना' },
  'ayushman-card':         { en: 'Ayushman Card',                     hi: 'आयुष्मान कार्ड' },
  sanitation:              { en: 'Sanitation / Cleanliness',          hi: 'सफाई व्यवस्था' },
  drainage:                { en: 'Drainage System',                   hi: 'नाली व्यवस्था' },
  'labour-card':           { en: 'Labour Card',                       hi: 'मजदूर कार्ड' },
  'street-light':          { en: 'Street Light Complaint',            hi: 'स्ट्रीट लाइट कंप्लेंट' },
  complaint:               { en: 'Complaint',                         hi: 'शिकायत' },
  other:                   { en: 'Other Problem',                     hi: 'अन्य समस्या' },
  'old-age-pension':       { en: 'Old Age Pension (वृद्धा पेंशन)',    hi: 'वृद्धा पेंशन' },
  'widow-pension':         { en: 'Widow Pension (विधवा पेंशन)',       hi: 'विधवा पेंशन' },
  'pm-awas-yojana':        { en: 'PM Awas Yojana',                    hi: 'प्रधानमंत्री आवास योजना' },
  'girl-death-assistance': { en: 'Girl Death Assistance ₹2000',       hi: 'मृत्यु पश्चात लड़की सहयोग राशि ₹2000' },
};

interface FormData {
  fullName: string;
  mobile: string;
  address: string;
  aadharNo?: string;
  rationCardNo?: string;
  actionType?: string;
  memberName?: string;
  familyMembers?: string;
  workType?: string;
  area?: string;
  landmark?: string;
  subject?: string;
  description: string;
}

const t = (lang: 'en' | 'hi', en: string, hi: string) => (lang === 'en' ? en : hi);

/** Build a clean address string from a Nominatim reverse-geocode response */
function buildAddress(addr: Record<string, string>): string {
  return [
    addr.house_number,
    addr.road || addr.pedestrian || addr.footway,
    addr.suburb || addr.neighbourhood || addr.village || addr.hamlet,
    addr.city_district || addr.county,
    addr.city || addr.town || addr.municipality,
    addr.state_district,
    addr.state,
    addr.postcode,
  ]
    .filter(Boolean)
    .join(', ');
}

export default function ServiceRequestForm({
  serviceType,
  onSuccess,
}: {
  serviceType: ServiceType;
  onSuccess?: () => void;
}) {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const label = SERVICE_LABELS[serviceType];

  /** Fetch current GPS position and reverse-geocode it into the address field */
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(t(lang,
        'Geolocation is not supported by your browser.',
        'आपका ब्राउज़र जियोलोकेशन का समर्थन नहीं करता।'
      ));
      return;
    }
    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json&accept-language=en`,
            { headers: { 'User-Agent': 'CitizenServicesPortal/1.0' } }
          );
          const data = await res.json();
          const addressStr = buildAddress(data.address || {}) || data.display_name || '';
          setValue('address', addressStr, { shouldValidate: true, shouldDirty: true });
        } catch {
          setLocationError(t(lang,
            'Could not fetch address. Please type it manually.',
            'पता प्राप्त नहीं हो सका। कृपया मैन्युअल रूप से दर्ज करें।'
          ));
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(t(lang,
            'Location permission denied. Please type your address.',
            'स्थान अनुमति अस्वीकृत। कृपया पता टाइप करें।'
          ));
        } else {
          setLocationError(t(lang,
            'Unable to detect location. Please type your address.',
            'स्थान पता नहीं चल सका। कृपया पता टाइप करें।'
          ));
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setError('');
    setSuccess(false);
    try {
      await saveFormData(user.uid, serviceType, { ...data, serviceType, lang });
      setSuccess(true);
      reset();
      onSuccess?.();
    } catch {
      setError(t(lang, 'Failed to submit. Please try again.', 'सबमिट करने में विफल। कृपया पुनः प्रयास करें।'));
    }
  };

  // Location button used as end adornment inside the address field
  const locationAdornment = (
    <InputAdornment position="end" sx={{ alignSelf: 'flex-start', mt: 0.5, mr: -0.5 }}>
      <Tooltip title={t(lang, 'Use my current location', 'मेरी वर्तमान स्थिति उपयोग करें')}>
        {/* span wrapper needed so Tooltip works on a disabled button */}
        <span>
          <IconButton
            onClick={handleGetLocation}
            disabled={locating}
            size="small"
            color="primary"
            aria-label={t(lang, 'Use current location', 'वर्तमान स्थान उपयोग करें')}
          >
            {locating
              ? <CircularProgress size={16} color="inherit" />
              : <MyLocationIcon fontSize="small" />}
          </IconButton>
        </span>
      </Tooltip>
    </InputAdornment>
  );

  // --- shared fields shown for every service ---
  const commonFields = (
    <>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={t(lang, 'Full Name', 'पूरा नाम')}
          fullWidth
          error={!!errors.fullName}
          helperText={errors.fullName?.message}
          {...register('fullName', { required: t(lang, 'Full name is required', 'पूरा नाम आवश्यक है') })}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={t(lang, 'Mobile Number', 'मोबाइल नंबर')}
          type="tel"
          fullWidth
          error={!!errors.mobile}
          helperText={errors.mobile?.message}
          {...register('mobile', {
            required: t(lang, 'Mobile number is required', 'मोबाइल नंबर आवश्यक है'),
            pattern: { value: /^[6-9]\d{9}$/, message: t(lang, 'Enter valid 10-digit mobile number', 'वैध 10-अंकीय मोबाइल नंबर दर्ज करें') },
          })}
        />
      </Grid>

      {/* Address with live-location button */}
      <Grid size={{ xs: 12 }}>
        <TextField
          label={t(lang, 'Full Address', 'पूरा पता')}
          fullWidth
          multiline
          rows={2}
          error={!!errors.address || !!locationError}
          helperText={locationError || errors.address?.message}
          slotProps={{
            input: {
              endAdornment: locationAdornment,
            },
          }}
          {...register('address', { required: t(lang, 'Address is required', 'पता आवश्यक है') })}
        />
      </Grid>
    </>
  );

  // --- service-specific extra fields ---
  const extraFields = () => {
    switch (serviceType) {
      case 'new-ration-card':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Aadhar Card Number', 'आधार कार्ड नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Number of Family Members', 'परिवार के सदस्यों की संख्या')}
                type="number"
                fullWidth
                error={!!errors.familyMembers}
                helperText={errors.familyMembers?.message}
                {...register('familyMembers', { required: t(lang, 'This field is required', 'यह फ़ील्ड आवश्यक है') })}
              />
            </Grid>
          </>
        );

      case 'ration-card-update':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Existing Ration Card Number', 'मौजूदा राशन कार्ड नंबर')}
                fullWidth
                error={!!errors.rationCardNo}
                helperText={errors.rationCardNo?.message}
                {...register('rationCardNo', { required: t(lang, 'Ration card number is required', 'राशन कार्ड नंबर आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label={t(lang, 'Action', 'कार्रवाई')}
                fullWidth
                defaultValue=""
                error={!!errors.actionType}
                helperText={errors.actionType?.message}
                {...register('actionType', { required: t(lang, 'Please select an action', 'कृपया कार्रवाई चुनें') })}
              >
                <MenuItem value="add">{t(lang, 'Add Member', 'सदस्य जोड़ें')}</MenuItem>
                <MenuItem value="remove">{t(lang, 'Remove Member', 'सदस्य हटाएं')}</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, "Member's Name (to add/remove)", 'सदस्य का नाम (जोड़ें/हटाएं)')}
                fullWidth
                error={!!errors.memberName}
                helperText={errors.memberName?.message}
                {...register('memberName', { required: t(lang, "Member's name is required", 'सदस्य का नाम आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, "Member's Aadhar Number", 'सदस्य का आधार नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
          </>
        );

      case 'ayushman-card':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Aadhar Card Number', 'आधार कार्ड नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Number of Family Members', 'परिवार के सदस्यों की संख्या')}
                type="number"
                fullWidth
                {...register('familyMembers')}
              />
            </Grid>
          </>
        );

      case 'labour-card':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Aadhar Card Number', 'आधार कार्ड नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Type of Work', 'काम का प्रकार')}
                fullWidth
                error={!!errors.workType}
                helperText={errors.workType?.message}
                placeholder={t(lang, 'e.g. Construction, Agriculture…', 'जैसे निर्माण, कृषि…')}
                {...register('workType', { required: t(lang, 'Work type is required', 'काम का प्रकार आवश्यक है') })}
              />
            </Grid>
          </>
        );

      case 'sanitation':
      case 'drainage':
      case 'street-light':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Area / Mohalla', 'क्षेत्र / मोहल्ला')}
                fullWidth
                error={!!errors.area}
                helperText={errors.area?.message}
                {...register('area', { required: t(lang, 'Area is required', 'क्षेत्र आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Landmark (optional)', 'लैंडमार्क (वैकल्पिक)')}
                fullWidth
                {...register('landmark')}
              />
            </Grid>
          </>
        );

      case 'complaint':
      case 'other':
        return (
          <Grid size={{ xs: 12 }}>
            <TextField
              label={t(lang, 'Subject', 'विषय')}
              fullWidth
              error={!!errors.subject}
              helperText={errors.subject?.message}
              {...register('subject', { required: t(lang, 'Subject is required', 'विषय आवश्यक है') })}
            />
          </Grid>
        );

      case 'old-age-pension':
      case 'widow-pension':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Aadhar Card Number', 'आधार कार्ड नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Age', 'आयु')}
                type="number"
                fullWidth
                error={!!errors.familyMembers}
                helperText={errors.familyMembers?.message}
                {...register('familyMembers', { required: t(lang, 'Age is required', 'आयु आवश्यक है') })}
              />
            </Grid>
            {serviceType === 'widow-pension' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label={t(lang, "Husband's Death Certificate Number", 'पति का मृत्यु प्रमाण पत्र नंबर')}
                  fullWidth
                  {...register('rationCardNo')}
                />
              </Grid>
            )}
          </>
        );

      case 'pm-awas-yojana':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Aadhar Card Number', 'आधार कार्ड नंबर')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', {
                  required: t(lang, 'Aadhar number is required', 'आधार नंबर आवश्यक है'),
                  pattern: { value: /^\d{12}$/, message: t(lang, 'Enter valid 12-digit Aadhar number', '12-अंकीय आधार नंबर दर्ज करें') },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Number of Family Members', 'परिवार के सदस्यों की संख्या')}
                type="number"
                fullWidth
                {...register('familyMembers')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t(lang, 'Current Housing Status', 'वर्तमान आवास स्थिति')}
                select
                fullWidth
                defaultValue=""
                error={!!errors.actionType}
                helperText={errors.actionType?.message}
                {...register('actionType', { required: t(lang, 'Please select housing status', 'कृपया आवास स्थिति चुनें') })}
              >
                <MenuItem value="no-house">{t(lang, 'No House', 'कोई घर नहीं')}</MenuItem>
                <MenuItem value="kutcha">{t(lang, 'Kutcha House (mud/thatch)', 'कच्चा मकान')}</MenuItem>
                <MenuItem value="damaged">{t(lang, 'Damaged / Incomplete House', 'क्षतिग्रस्त / अधूरा मकान')}</MenuItem>
              </TextField>
            </Grid>
          </>
        );

      case 'girl-death-assistance':
        return (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, "Deceased Girl's Name", 'मृत लड़की का नाम')}
                fullWidth
                error={!!errors.memberName}
                helperText={errors.memberName?.message}
                {...register('memberName', { required: t(lang, "Girl's name is required", 'लड़की का नाम आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Date of Death', 'मृत्यु की तारीख')}
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.subject}
                helperText={errors.subject?.message}
                {...register('subject', { required: t(lang, 'Date of death is required', 'मृत्यु की तारीख आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Death Certificate Number', 'मृत्यु प्रमाण पत्र नंबर')}
                fullWidth
                error={!!errors.rationCardNo}
                helperText={errors.rationCardNo?.message}
                {...register('rationCardNo', { required: t(lang, 'Death certificate number is required', 'मृत्यु प्रमाण पत्र नंबर आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Applicant Relation to Deceased', 'आवेदक का मृतक से संबंध')}
                fullWidth
                placeholder={t(lang, 'e.g. Father, Mother, Brother…', 'जैसे पिता, माता, भाई…')}
                error={!!errors.workType}
                helperText={errors.workType?.message}
                {...register('workType', { required: t(lang, 'Relation is required', 'संबंध आवश्यक है') })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t(lang, 'Bank Account Number (for transfer)', 'बैंक खाता नंबर (राशि हस्तांतरण के लिए)')}
                fullWidth
                error={!!errors.aadharNo}
                helperText={errors.aadharNo?.message}
                {...register('aadharNo', { required: t(lang, 'Bank account number is required', 'बैंक खाता नंबर आवश्यक है') })}
              />
            </Grid>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Card sx={{ mb: 4 }}>
      <CardHeader
        title={lang === 'en' ? label.en : label.hi}
        subheader={t(
          lang,
          'Please fill in all required fields and submit your request.',
          'कृपया सभी आवश्यक फ़ील्ड भरें और अपना अनुरोध सबमिट करें।'
        )}
      />
      <CardContent>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
            {t(lang, 'Your request has been submitted successfully!', 'आपका अनुरोध सफलतापूर्वक सबमिट हो गया है!')}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            {/* Personal / Contact details */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t(lang, 'Personal Details', 'व्यक्तिगत विवरण')}
              </Typography>
              <Divider />
            </Grid>

            {commonFields}

            {/* Service-specific fields */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
                {t(lang, 'Request Details', 'अनुरोध विवरण')}
              </Typography>
              <Divider />
            </Grid>

            {extraFields()}

            {/* Description — always shown */}
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t(lang, 'Description / Additional Details', 'विवरण / अतिरिक्त जानकारी')}
                multiline
                rows={4}
                fullWidth
                error={!!errors.description}
                helperText={errors.description?.message}
                placeholder={t(
                  lang,
                  'Please describe your request in detail…',
                  'कृपया अपना अनुरोध विस्तार से बताएं…'
                )}
                {...register('description', {
                  required: t(lang, 'Description is required', 'विवरण आवश्यक है'),
                  minLength: { value: 10, message: t(lang, 'At least 10 characters', 'कम से कम 10 अक्षर') },
                })}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? <CircularProgress size={18} color="inherit" /> : <SendIcon />
                }
              >
                {isSubmitting
                  ? t(lang, 'Submitting…', 'सबमिट हो रहा है…')
                  : t(lang, 'Submit Request', 'अनुरोध सबमिट करें')}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}
