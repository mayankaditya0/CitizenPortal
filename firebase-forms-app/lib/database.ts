import { ref, push, set, get, update, remove, query, orderByChild } from 'firebase/database';
import { db } from './firebase';

export interface AdminSubmission {
  id: string;
  formType: string;
  submittedBy: string;
  createdAt: number;
  [key: string]: unknown;
}

const ALL_SERVICE_TYPES = [
  'new-ration-card', 'ration-card-update', 'ayushman-card', 'sanitation',
  'drainage', 'labour-card', 'street-light', 'complaint', 'other',
  'old-age-pension', 'widow-pension', 'pm-awas-yojana', 'girl-death-assistance',
];

// In-memory store used when Firebase is not yet configured (demo mode)
const _demoStore: Record<string, Array<Record<string, unknown>>> = {};
const _isDemoUser = (uid: string) =>
  uid === 'demo-user-001' || uid === 'demo-admin-001';

// Pre-populated demo admin submissions so admin dashboard is not empty on first load
const _adminStore: Record<string, AdminSubmission[]> = {
  'new-ration-card': [
    {
      id: 'demo-s1', formType: 'new-ration-card', submittedBy: 'demo-user-001',
      fullName: 'Ramesh Kumar', mobile: '9876543210', address: 'Ward 5, Sector 3',
      aadharNo: '123456789012', familyMembers: '4',
      description: 'Applying for new ration card',
      createdAt: Date.now() - 3600000,
    },
  ],
  'ayushman-card': [
    {
      id: 'demo-s2', formType: 'ayushman-card', submittedBy: 'demo-user-001',
      fullName: 'Sunita Devi', mobile: '9123456780', address: 'Mohalla Ram Nagar',
      aadharNo: '987654321098', description: 'Requesting Ayushman card',
      createdAt: Date.now() - 7200000,
    },
  ],
  'street-light': [
    {
      id: 'demo-s3', formType: 'street-light', submittedBy: 'demo-user-001',
      fullName: 'Manoj Singh', mobile: '8800123456', address: 'Near Bus Stand',
      area: 'Ward 7', description: 'Street light not working since 2 weeks',
      createdAt: Date.now() - 86400000,
    },
  ],
};

export const saveFormData = async (
  userId: string,
  formType: string,
  data: object
) => {
  const entry = {
    ...(data as Record<string, unknown>),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (_isDemoUser(userId)) {
    const key = `demo-${Date.now()}`;
    const userEntry = { id: key, ...entry };
    if (!_demoStore[formType]) _demoStore[formType] = [];
    _demoStore[formType].unshift(userEntry);
    // Also mirror to admin store
    if (!_adminStore[formType]) _adminStore[formType] = [];
    _adminStore[formType].unshift({
      id: key, formType, submittedBy: userId, ...entry,
    });
    return key;
  }

  const formRef = ref(db, `users/${userId}/forms/${formType}`);
  const newRef = push(formRef);
  await set(newRef, entry);
  // Mirror to shared /submissions path for admin
  const submissionRef = ref(db, `submissions/${formType}/${newRef.key}`);
  await set(submissionRef, { ...entry, submittedBy: userId });
  return newRef.key;
};

export const updateFormData = async (
  userId: string,
  formType: string,
  entryId: string,
  data: object
) => {
  const entryRef = ref(db, `users/${userId}/forms/${formType}/${entryId}`);
  await update(entryRef, { ...(data as Record<string, unknown>), updatedAt: Date.now() });
};

export const getFormEntries = async (userId: string, formType: string) => {
  if (_isDemoUser(userId)) {
    return _demoStore[formType] ?? [];
  }
  const formRef = query(
    ref(db, `users/${userId}/forms/${formType}`),
    orderByChild('createdAt')
  );
  const snapshot = await get(formRef);
  if (!snapshot.exists()) return [];
  const entries: Array<{ id: string } & Record<string, unknown>> = [];
  snapshot.forEach((child) => {
    entries.push({ id: child.key as string, ...child.val() });
  });
  return entries.reverse();
};

export const deleteFormEntry = async (
  userId: string,
  formType: string,
  entryId: string
) => {
  if (_isDemoUser(userId)) {
    if (_demoStore[formType]) {
      _demoStore[formType] = _demoStore[formType].filter((e) => e.id !== entryId);
    }
    if (_adminStore[formType]) {
      _adminStore[formType] = _adminStore[formType].filter((e) => e.id !== entryId);
    }
    return;
  }
  await remove(ref(db, `users/${userId}/forms/${formType}/${entryId}`));
  await remove(ref(db, `submissions/${formType}/${entryId}`));
};

export const getAdminSubmissions = async (
  userId: string,
  formType?: string
): Promise<AdminSubmission[]> => {
  // Demo admin — use in-memory store
  if (userId === 'demo-admin-001') {
    if (formType) return _adminStore[formType] ?? [];
    return ALL_SERVICE_TYPES
      .flatMap((t) => (_adminStore[t] ?? []).map((s) => ({ ...s, formType: t })))
      .sort((a, b) => b.createdAt - a.createdAt);
  }
  // Real Firebase — fetch from shared /submissions path
  const types = formType ? [formType] : ALL_SERVICE_TYPES;
  const results: AdminSubmission[] = [];
  for (const t of types) {
    try {
      const snap = await get(
        query(ref(db, `submissions/${t}`), orderByChild('createdAt'))
      );
      if (snap.exists()) {
        snap.forEach((child) => {
          results.push({ id: child.key as string, formType: t, ...child.val() } as AdminSubmission);
        });
      }
    } catch {
      // skip if type has no entries
    }
  }
  return results.sort((a, b) => b.createdAt - a.createdAt);
};
