import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/lib/cn';

const tones = { brand: 'bg-brand', data: 'bg-data', data2: 'bg-data-2' } as const;

type ProgressProps = React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
  tone?: keyof typeof tones;
};

const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, tone = 'brand', ...props }, ref) => {
    const v = Math.max(0, Math.min(100, Number.isFinite(value) ? (value as number) : 0));
    return (
      <ProgressPrimitive.Root
        ref={ref}
        value={v}
        className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-line', className)}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn('h-full w-full flex-1 rounded-full transition-transform duration-300 ease-out', tones[tone])}
          style={{ transform: `translateX(-${100 - v}%)` }}
        />
      </ProgressPrimitive.Root>
    );
  }
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
