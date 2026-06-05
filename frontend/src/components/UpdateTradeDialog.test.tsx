import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UpdateTradeDialog } from './UpdateTradeDialog';
import { makeTrade } from '../test/factories';

describe('UpdateTradeDialog', () => {
  it('pre-fills quantity and price from the trade', () => {
    const trade = makeTrade({ quantity: 250, price: 42.5 });
    render(<UpdateTradeDialog trade={trade} onClose={() => {}} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText('Quantity')).toHaveValue(250);
    expect(screen.getByLabelText('Price')).toHaveValue(42.5);
  });

  it('shows symbol and side as fixed (not editable)', () => {
    const trade = makeTrade({ symbol: 'MSFT', side: 'Sell' });
    render(<UpdateTradeDialog trade={trade} onClose={() => {}} onSubmit={vi.fn()} />);
    expect(screen.getByText(/MSFT · Sell/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Symbol')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Side')).not.toBeInTheDocument();
  });

  it('submits the trade id with new quantity and price', async () => {
    const trade = makeTrade({ tradeId: 'TRD-7', quantity: 100, price: 10 });
    const onSubmit = vi.fn();
    render(<UpdateTradeDialog trade={trade} onClose={() => {}} onSubmit={onSubmit} />);
    const qty = screen.getByLabelText('Quantity');
    await userEvent.clear(qty);
    await userEvent.type(qty, '500');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledWith('TRD-7', { quantity: 500, price: 10 });
  });
});
