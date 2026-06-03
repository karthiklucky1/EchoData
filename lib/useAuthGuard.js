import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from './supabaseClient';

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'karthiklucky699@gmail.com';

export function useAuthGuard({ adminOnly = false } = {}) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace('/login');
        return;
      }
      if (adminOnly && user.email !== ADMIN_EMAIL) {
        router.replace('/dashboard');
        return;
      }
      setChecked(true);
    });
  }, []);

  return checked;
}
