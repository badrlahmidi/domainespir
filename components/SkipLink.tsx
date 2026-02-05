/**
 * SkipLink Component
 *
 * Provides a skip link for keyboard users to bypass navigation
 * and jump directly to the main content.
 *
 * The link is visually hidden until focused, meeting WCAG 2.1 guidelines.
 */

import { cn } from '@/utils/cn';

export interface SkipLinkProps {
  /** Target element ID (without #) */
  targetId?: string;
  /** Link text */
  children?: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
}

export function SkipLink({
  targetId = 'main-content',
  children = 'Aller au contenu principal',
  className,
}: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className={cn(
        // Hidden by default
        'sr-only',
        // Visible when focused
        'focus:not-sr-only focus:absolute focus:z-[100]',
        'focus:top-4 focus:left-4',
        'focus:px-4 focus:py-2',
        'focus:bg-lime-600 focus:text-white',
        'focus:rounded-lg focus:shadow-lg',
        'focus:outline-none focus:ring-2 focus:ring-lime-500 focus:ring-offset-2',
        'focus:font-medium',
        className
      )}
    >
      {children}
    </a>
  );
}

/**
 * SkipLinks Component
 *
 * Multiple skip links for complex pages with multiple sections.
 */
export interface SkipLinksProps {
  links: Array<{
    targetId: string;
    label: string;
  }>;
}

export function SkipLinks({ links }: SkipLinksProps) {
  return (
    <div className="skip-links">
      {links.map(link => (
        <SkipLink key={link.targetId} targetId={link.targetId}>
          {link.label}
        </SkipLink>
      ))}
    </div>
  );
}

SkipLink.displayName = 'SkipLink';
SkipLinks.displayName = 'SkipLinks';

export default SkipLink;
