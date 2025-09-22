// Moving by-code.tsx to scan/code-input.tsx
'use client';

import { type FC, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Search, Loader } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { httpPost } from '@/lib/http';

import { toast } from 'sonner';

interface ComponentProps {
  onScanComplete: (result: ScanResult | null) => void;
  onLoading: (isLoading: boolean) => void;
}

type FormData = {
  // framework: string;
  content: string;
};

const frameworks = [
  { value: 'package.json', label: 'package.json (Node.js)', icon: '📦', disabled: false },
  { value: 'requirements.txt', label: 'requirements.txt (Python)', icon: '🐍', disabled: false },
  { value: 'pom.xml', label: 'pom.xml (Java)', icon: '☕', disabled: true },
  { value: 'composer.json', label: 'composer.json (PHP)', icon: '🐘', disabled: true },
  { value: 'gemfile', label: 'Gemfile (Ruby)', icon: '💎', disabled: true }
];

const CodeInputScan: FC<ComponentProps> = ({ onScanComplete, onLoading }) => {
  const { register, handleSubmit, formState, control } = useForm<FormData>();
  const { isSubmitting } = formState;

  const onSubmit = handleSubmit(async (data) => {
    onLoading(true);
    try {
      const result = await httpPost<APIResponse<ScanResult>>('/api/scan/code-input', data);
      onScanComplete(result.data);
    } catch (error: any) {
      onScanComplete(null);
      toast.error(error?.message || 'Failed to scan', {
        description: error?.detail
      });
    } finally {
      onLoading(false);
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-6"
    >
      {/* <div className="grid gap-2">
        <Label htmlFor="framework">Select File Type:</Label>
        <select
          id="framework"
          className="w-full border rounded-md px-3 py-2 text-sm"
          required
          defaultValue={''}
          {...register('framework')}
        >
          <option
            value=""
            disabled
          >
            Select a framework
          </option>
          {frameworks.map((rec) => (
            <option
              key={rec.value}
              value={rec.value}
              disabled={rec.disabled}
            >
              {rec.icon} {rec.label}
            </option>
          ))}
        </select>
      </div> */}
      <div className="grid gap-2">
        <Label>Paste your code here:</Label>
        <Textarea
          required
          placeholder="Enter the contents of the dependency file here..."
          className="min-h-[150px]"
          {...register('content')}
        />
      </div>
      <div>
        <Button
          type="submit"
          className="min-w-[200px] cursor-pointer"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader className="animate-spin" /> : <Search />}
          Star Scan
        </Button>
      </div>
    </form>
  );
};

export default CodeInputScan;
