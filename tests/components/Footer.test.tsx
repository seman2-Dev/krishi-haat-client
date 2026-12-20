import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from '@/components/layout/Footer';
import { CROP_CATEGORIES } from '@/lib/constants/geo';

describe('Footer', () => {
  it('contains logo, tagline, quick links, all crop categories, contact, year and X/Facebook links', () => {
    render(<Footer year={2031} />);
    expect(screen.getByRole('link', { name: /krishihaat home/i })).toBeInTheDocument();
    expect(screen.getByText(/pre-ordered straight from verified farmers/i)).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Quick links' })).toBeInTheDocument();
    for (const c of CROP_CATEGORIES) expect(screen.getByRole('link', { name: c })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /@/ })).toHaveAttribute('href', expect.stringMatching(/^mailto:/));
    expect(screen.getByText(/© 2031 KrishiHaat/)).toBeInTheDocument();
    const x = screen.getByRole('link', { name: 'KrishiHaat on X' });
    expect(x).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(x.querySelector('path')?.getAttribute('d')).toMatch(/^M18\.901/); // the X mark, not the legacy bird
  });
  it('defaults the year to the current year', () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()}`))).toBeInTheDocument();
  });
});
