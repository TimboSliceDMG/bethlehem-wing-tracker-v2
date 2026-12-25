import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { FilterState } from '../../types/wing';
import { FilterBar } from './FilterBar';

const defaultFilters: FilterState = {
  query: '',
  zip: '18018',
  day: 'All',
  style: 'All',
  passport: 'all',
  sortBy: 'overall',
  wingNightOnly: false,
};

describe('FilterBar', () => {
  it('updates search query, day filter, sort order, and passport tab', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onTick = vi.fn();

    render(
      <FilterBar
        activeCity="Bethlehem"
        filters={defaultFilters}
        resultCount={17}
        totalCount={17}
        savedCount={3}
        visitedCount={5}
        onChange={onChange}
        onTick={onTick}
      />
    );

    await user.type(screen.getByLabelText('Search wing spots'), 'M');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ query: 'M' }));

    await user.click(screen.getByRole('button', { name: 'Thu' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ day: 'Thu' }));

    await user.selectOptions(screen.getByLabelText('Sort wing spots'), 'pricePerWing');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ sortBy: 'pricePerWing' }));

    await user.click(screen.getByRole('button', { name: /saved \(3\)/i }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ passport: 'saved' }));
    expect(onTick).toHaveBeenCalled();
  });
});
