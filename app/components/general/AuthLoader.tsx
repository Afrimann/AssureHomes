// components/AuthLoader.tsx
'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/app/store';

export default function AuthLoader() {
  const loadUserFromStorage = useAppStore((state) => state.loadUserFromStorage);

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  return null; // invisible
}