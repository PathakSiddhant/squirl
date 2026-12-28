'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';

import { exportLedger } from '@/app/actions/accounts';
import { today } from '@/lib/date';

import { Button } from '../ui/button';

export function ExportButton() {
  const [pending, startTransition] = useTransition();

  const download = () => {
    startTransition(async () => {
      const json = await exportLedger();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `squirl-${today()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Exported');
    });
  };

  return (
    <Button variant="secondary" onClick={download} disabled={pending}>
      Download everything as JSON
    </Button>
  );
}
