import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toolbar } from './Toolbar';

const noop = () => {};

describe('Toolbar', () => {
  it('shows the live connection state', () => {
    render(<Toolbar connection="connected" generatorRunning={false} onAdd={noop} onToggleGenerator={noop} />);
    expect(screen.getByText('connected')).toBeInTheDocument();
  });

  it('labels the simulator button "Start" when stopped', () => {
    render(<Toolbar connection="connected" generatorRunning={false} onAdd={noop} onToggleGenerator={noop} />);
    expect(screen.getByRole('button', { name: /Start Simulator/i })).toBeInTheDocument();
  });

  it('labels the simulator button "Stop" when running', () => {
    render(<Toolbar connection="connected" generatorRunning onAdd={noop} onToggleGenerator={noop} />);
    expect(screen.getByRole('button', { name: /Stop Simulator/i })).toBeInTheDocument();
  });

  it('fires onAdd when Add Trade is clicked', async () => {
    const onAdd = vi.fn();
    render(<Toolbar connection="connected" generatorRunning={false} onAdd={onAdd} onToggleGenerator={noop} />);
    await userEvent.click(screen.getByRole('button', { name: /Add Trade/i }));
    expect(onAdd).toHaveBeenCalledOnce();
  });

  it('fires onToggleGenerator when the simulator button is clicked', async () => {
    const onToggle = vi.fn();
    render(<Toolbar connection="connected" generatorRunning={false} onAdd={noop} onToggleGenerator={onToggle} />);
    await userEvent.click(screen.getByRole('button', { name: /Start Simulator/i }));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
