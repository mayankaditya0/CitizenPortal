'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/lib/firebase';

export type UserRole = 'admin' | 'user' | null;

const DEMO_USER = {
  uid: 'demo-user-001',
  displayName: 'Demo User',
  email: 'demo@example.com',
  photoURL: null,
} as unknown as User;

const DEMO_ADMIN_USER = {
  uid: 'demo-admin-001',
  displayName: 'Demo Admin',
  email: 'admin@demo.com',
  photoURL: null,
} as unknown as User;

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  role: UserRole;
  demoLogin: () => void;
  demoAdminLogin: () => void;
  demoLogout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  role: null,
  demoLogin: () => {},
  demoAdminLogin: () => {},
  demoLogout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole>(null);

  // Track whether the user explicitly chose demo mode.
  // When true, onAuthStateChanged must not overwrite the demo user state.
  const isDemoMode = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 3000);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeout);

      // If a demo login is active, ignore Firebase's null signal completely.
      if (isDemoMode.current) {
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const snap = await get(ref(db, `users/${firebaseUser.uid}/profile/role`));
          setRole(snap.exists() ? (snap.val() as UserRole) : 'user');
        } catch {
          setRole('user');
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  const demoLogin = () => {
    isDemoMode.current = true;
    setUser(DEMO_USER);
    setRole('user');
    setLoading(false);
  };

  const demoAdminLogin = () => {
    isDemoMode.current = true;
    setUser(DEMO_ADMIN_USER);
    setRole('admin');
    setLoading(false);
  };

  const demoLogout = () => {
    isDemoMode.current = false;
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, role, demoLogin, demoAdminLogin, demoLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
