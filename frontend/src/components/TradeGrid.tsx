import { useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule, ModuleRegistry, themeQuartz,
  type ColDef, type GridApi, type GridReadyEvent, type ValueFormatterParams,
} from 'ag-grid-community';
import { IconButton, Stack, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CancelIcon from '@mui/icons-material/Cancel';
import type { Trade } from '../api/types';
import { useTradeStore } from '../store/tradeStore';

ModuleRegistry.registerModules([AllCommunityModule]);

interface Props {
  onEdit: (trade: Trade) => void;
  onCancel: (trade: Trade) => void;
}

const flashColors: Record<string, string> = {
  Created: 'rgba(76, 175, 80, 0.35)',
  Updated: 'rgba(255, 193, 7, 0.35)',
  Cancelled: 'rgba(244, 67, 54, 0.35)',
};

function ActionsRenderer(props: { data?: Trade; onEdit: Props['onEdit']; onCancel: Props['onCancel'] }) {
  const t = props.data;
  if (!t) return null;
  const disabled = t.status === 'Cancelled';
  return (
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Update">
        <span>
          <IconButton size="small" disabled={disabled} onClick={() => props.onEdit(t)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Cancel">
        <span>
          <IconButton size="small" color="error" disabled={disabled} onClick={() => props.onCancel(t)}>
            <CancelIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}

export function TradeGrid({ onEdit, onCancel }: Props) {
  const trades = useTradeStore((s) => s.trades);
  const flashes = useTradeStore((s) => s.flashes);
  const apiRef = useRef<GridApi<Trade> | null>(null);

  const columnDefs = useMemo<ColDef<Trade>[]>(() => [
    { headerName: 'Trade ID', field: 'tradeId', flex: 1, minWidth: 100 },
    {
      headerName: 'Time', field: 'updatedAt', flex: 1, minWidth: 100, sort: 'desc',
      valueFormatter: (p: ValueFormatterParams<Trade, string>) =>
        p.value ? new Date(p.value).toLocaleTimeString() : '',
    },
    { headerName: 'Trader', field: 'trader', flex: 1, minWidth: 100 },
    { headerName: 'Symbol', field: 'symbol', flex: 1, minWidth: 90 },
    {
      headerName: 'Side', field: 'side', flex: 1, minWidth: 80,
      cellStyle: (p) => ({ color: p.value === 'Buy' ? '#2e7d32' : '#c62828', fontWeight: 600 }),
    },
    {
      headerName: 'Quantity', field: 'quantity', flex: 1, minWidth: 100, type: 'numericColumn',
      valueFormatter: (p) => p.value?.toLocaleString() ?? '',
    },
    {
      headerName: 'Price', field: 'price', flex: 1, minWidth: 100, type: 'numericColumn',
      valueFormatter: (p) => (p.value != null ? Number(p.value).toFixed(2) : ''),
    },
    { headerName: 'Status', field: 'status', flex: 1, minWidth: 100 },
    {
      headerName: 'Actions', width: 110, minWidth: 110, sortable: false, filter: false,
      cellRenderer: ActionsRenderer,
      cellRendererParams: { onEdit, onCancel },
    },
  ], [onEdit, onCancel]);

  const defaultColDef = useMemo<ColDef>(() => ({ sortable: true, filter: true, resizable: true }), []);

  const getRowStyle = (params: { data?: Trade }) => {
    const t = params.data;
    if (!t) return undefined;
    const flash = flashes[t.tradeId];
    const base: Record<string, string> = {};
    if (t.status === 'Cancelled') {
      base.textDecoration = 'line-through';
      base.color = '#9e9e9e';
      base.fontStyle = 'italic';
    }
    if (flash) {
      base.backgroundColor = flashColors[flash.type];
      base.transition = 'background-color 1s ease';
    }
    return base;
  };

  const onGridReady = (e: GridReadyEvent<Trade>) => { apiRef.current = e.api; };

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <AgGridReact<Trade>
        theme={themeQuartz}
        rowData={trades}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        getRowId={(p) => p.data.tradeId}
        getRowStyle={getRowStyle}
        animateRows
        onGridReady={onGridReady}
      />
    </div>
  );
}
