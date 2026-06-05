import { useEffect, useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Stack, TextField, Typography,
} from '@mui/material';
import type { Trade, UpdateTradeRequest } from '../api/types';

interface Props {
  trade: Trade | null;
  onClose: () => void;
  onSubmit: (id: string, req: UpdateTradeRequest) => void;
}

export function UpdateTradeDialog({ trade, onClose, onSubmit }: Props) {
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (trade) {
      setQuantity(String(trade.quantity));
      setPrice(String(trade.price));
    }
  }, [trade]);

  const qty = Number(quantity);
  const px = Number(price);
  const valid = qty > 0 && px > 0;

  const submit = () => {
    if (!trade || !valid) return;
    onSubmit(trade.tradeId, { quantity: qty, price: px });
    onClose();
  };

  return (
    <Dialog open={!!trade} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Update {trade?.tradeId}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {trade?.symbol} · {trade?.side} (fixed)
          </Typography>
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
        <Button variant="contained" onClick={submit} disabled={!valid}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}
