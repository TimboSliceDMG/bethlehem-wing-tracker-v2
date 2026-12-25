import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HeaderBar } from './HeaderBar';

describe('HeaderBar', () => {
  it('sanitizes ZIP input, submits search, switches view modes, and triggers controls', async () => {
    const user = userEvent.setup();
    const onSearchZip = vi.fn();
    const onViewModeChange = vi.fn();
    const onToggleMute = vi.fn();
    const onOpenSpinner = vi.fn();

    render(
      <HeaderBar
        activeCity="Bethlehem"
        zip="18018"
        zipStatus="17 curated wing spots"
        isSearchingZip={false}
        viewMode="list"
        muted={false}
        tonightCount={4}
        onSearchZip={onSearchZip}
        onViewModeChange={onViewModeChange}
        onToggleMute={onToggleMute}
        onJumpToTonight={vi.fn()}
        onOpenSpinner={onOpenSpinner}
        onOpenDevPanel={vi.fn()}
      />
    );

    const zipInput = screen.getByLabelText('US ZIP code');
    await user.clear(zipInput);
    await user.type(zipInput, '18a015!');
    expect(zipInput).toHaveValue('18015');

    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(onSearchZip).toHaveBeenCalledWith('18015');

    await user.click(screen.getByRole('button', { name: 'Rankings' }));
    expect(onViewModeChange).toHaveBeenCalledWith('rankings');

    await user.click(screen.getByRole('button', { name: 'Map' }));
    expect(onViewModeChange).toHaveBeenCalledWith('map');

    await user.click(screen.getByRole('button', { name: 'Pick Spot' }));
    expect(onOpenSpinner).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Mute UI sound' }));
    expect(onToggleMute).toHaveBeenCalledTimes(1);
  });
});
