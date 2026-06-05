import { AppBar, Box, Button, Chip, Toolbar as MuiToolbar, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import type { ConnectionState } from '../store/tradeStore';

interface Props {
  connection: ConnectionState;
  generatorRunning: boolean;
  onAdd: () => void;
  onToggleGenerator: () => void;
}

const connColor: Record<ConnectionState, 'success' | 'warning' | 'error'> = {
  connected: 'success',
  reconnecting: 'warning',
  disconnected: 'error',
};

export function Toolbar({ connection, generatorRunning, onAdd, onToggleGenerator }: Props) {
  return (
    <AppBar position="static" color="default" elevation={1}>
      <MuiToolbar>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Trade Blotter</Typography>
        <Chip
          size="small"
          label={connection}
          color={connColor[connection]}
          sx={{ ml: 2, textTransform: 'capitalize' }}
        />
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant="outlined"
          color={generatorRunning ? 'error' : 'success'}
          startIcon={generatorRunning ? <StopIcon /> : <PlayArrowIcon />}
          onClick={onToggleGenerator}
          sx={{ mr: 2 }}
        >
          {generatorRunning ? 'Stop' : 'Start'} Simulator
        </Button>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
          Add Trade
        </Button>
      </MuiToolbar>
    </AppBar>
  );
}
