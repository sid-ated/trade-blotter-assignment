import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddTradeDialog } from './AddTradeDialog';

describe('AddTradeDialog', () => {
  it('submits a valid trade with symbol, side, quantity and price', async () => {
    const onSubmit = vi.fn();
    render(<AddTradeDialog open onClose={() => {}} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ symbol: 'AAPL', side: 'Buy', quantity: 100, price: 100 }),
    );
  });

  it('disables Add when quantity is not positive', async () => {
    render(<AddTradeDialog open onClose={() => {}} onSubmit={vi.fn()} />);
    const qty = screen.getByLabelText('Quantity');
    await userEvent.clear(qty);
    await userEvent.type(qty, '0');
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
  });

  it('disables Add when price is not positive', async () => {
    render(<AddTradeDialog open onClose={() => {}} onSubmit={vi.fn()} />);
    const price = screen.getByLabelText('Price');
    await userEvent.clear(price);
    await userEvent.type(price, '-5');
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
  });
});
