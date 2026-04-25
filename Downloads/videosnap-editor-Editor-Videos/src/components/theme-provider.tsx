'use client';

import { useEditorStore } from '@/store/editor-store';
import { useEffect, useState } from 'react';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const theme = useEditorStore((s) => s.theme);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.remove('dark', 'light', 'professional', 'creative', 'nature', 'sunset');
      document.documentElement.classList.add(theme);
    }
  }, [theme, mounted]);

  if (!mounted) {
    return <div className="dark">{children}</div>;
  }

  return <>{children}</>;
}