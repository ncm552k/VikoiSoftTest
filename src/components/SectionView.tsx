import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionViewProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'title'
> {
  title?: ReactNode;
  contained?: boolean;
  children: ReactNode;
}

const SectionView = ({
  title,
  contained = true,
  className,
  children,
  ...props
}: SectionViewProps) => {
  return (
    <section className={cn('border border-black py-8', className)} {...props}>
      <div className={cn(contained && 'container-site')}>
        {title && (
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">
            {title}
          </h2>
        )}
        {children}
      </div>
    </section>
  );
};

export default SectionView;
