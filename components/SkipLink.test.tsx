/**
 * SkipLink Component Tests - Accessibilité
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkipLink } from './SkipLink';

describe('SkipLink', () => {
  it('renders with default text', () => {
    render(<SkipLink />);
    expect(screen.getByText('Aller au contenu principal')).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<SkipLink>Skip to content</SkipLink>);
    expect(screen.getByText('Skip to content')).toBeInTheDocument();
  });

  it('has correct default href to main content', () => {
    render(<SkipLink />);
    const link = screen.getByRole('link', {
      name: /aller au contenu principal/i,
    });
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('uses custom targetId when provided', () => {
    render(<SkipLink targetId="main" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '#main');
  });

  it('is focusable for keyboard users', () => {
    render(<SkipLink />);
    const link = screen.getByRole('link');
    expect(link.tagName).toBe('A');
    expect(link).not.toHaveAttribute('tabindex', '-1');
  });
});
