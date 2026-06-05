import { useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  MenuItem, Stack, TextField,
} from '@mui/material';
import type { CreateTradeRequest, TradeSide } from '../api/types';

const SYMBOLS = ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA', 'NVDA', 'META', 'JPM'];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (req: CreateTradeRequest) => void;
}

export function AddTradeDialog({ open, onClose, onSubmit }: Props) {
  const [symbol, setSymbol] = useState('AAPL');
  const [side, setSide] = useState<TradeSide>('Buy');
  const [quantity, setQuantity] = useState('100');
  const [price, setPrice] = useState('100');

  const qty = Number(quantity);
  const px = Number(price);
  const valid = symbol && qty > 0 && px > 0;

  const submit = () => {
    if (!valid) return;
    onSubmit({ symbol, side, quantity: qty, price: px, trader: 'User' });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Add Trade</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField select label="Symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {SYMBOLS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField select label="Side" value={side} onChange={(e) => setSide(e.target.value as TradeSide)}>
            <MenuItem value="Buy">Buy</MenuItem>
            <MenuItem value="Sell">Sell</MenuItem>
          </TextField>
          <TextField
            label="Quantity" type="number" value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            error={quantity !== '' && qty <= 0}
          />
          <TextField
            label="Price" type="number" value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={price !== '' && px <= 0}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={!valid}>Add</Button>
      </DialogActions>
    </Dialog>
  );
}
