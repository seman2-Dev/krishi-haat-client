import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { STATUS_MAPS, statusMeta } from '@/lib/constants/status';

describe('Button', () => {
  it('loading disables the button, sets aria-busy and blocks clicks (duplicate-submit guard)', async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Pay</Button>);
    const b = screen.getByRole('button', { name: 'Pay' });
    expect(b).toBeDisabled(); expect(b).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });
  it('defaults to type=button so it never submits a form by accident', () => {
    render(<Button>x</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});

describe('status map', () => {
  it('shows pending orders as "Awaiting payment" (I-7)', () => expect(statusMeta('order', 'pending').label).toBe('Awaiting payment'));
  it('covers every status the server defines', () => {
    expect(Object.keys(STATUS_MAPS.batch)).toEqual(['open', 'dispatched', 'delivered', 'cancelled']);
    expect(Object.keys(STATUS_MAPS.payment)).toEqual(['unpaid', 'paid', 'refund_pending']);
    expect(Object.keys(STATUS_MAPS.transaction)).toEqual(['VALID', 'FAILED', 'CANCELLED']);
  });
  it('falls back to a neutral badge for unknown values instead of crashing', () => {
    render(<StatusBadge kind="order" value="mystery" />);
    expect(screen.getByText('mystery')).toBeInTheDocument();
  });
});

describe('EmptyState / ErrorState', () => {
  it('EmptyState renders title, description and action', () => {
    render(<EmptyState title="No orders" description="Nothing yet" action={<button>Browse</button>} />);
    expect(screen.getByRole('status')).toHaveTextContent('No orders');
    expect(screen.getByRole('button', { name: 'Browse' })).toBeInTheDocument();
  });
  it('ErrorState is an alert with a working Retry', async () => {
    const retry = vi.fn();
    render(<ErrorState message="Offline" onRetry={retry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Offline');
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(retry).toHaveBeenCalled();
  });
});

describe('ConfirmDialog', () => {
  it('confirm calls onConfirm; cancel closes without confirming', async () => {
    const onConfirm = vi.fn(); const onOpenChange = vi.fn();
    render(<ConfirmDialog open onOpenChange={onOpenChange} title="Delete?" description="Sure?" confirmLabel="Delete" destructive onConfirm={onConfirm} />);
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Delete?');
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it('while loading the confirm button is blocked and the dialog cannot be dismissed', async () => {
    const onConfirm = vi.fn(); const onOpenChange = vi.fn();
    render(<ConfirmDialog open loading onOpenChange={onOpenChange} title="t" description="d" confirmLabel="Go" onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
