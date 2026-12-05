import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from './page';

vi.mock('../lib/freighter', () => ({
  getPublicKey: vi.fn().mockResolvedValue(''),
  connectWallet: vi.fn().mockResolvedValue('GABCDEFGHIJKLMNOPQRSTUVWX'),
}));

vi.mock('../lib/api', () => ({
  getTotalVolume24h: vi
    .fn()
    .mockResolvedValue({ totalVolume24h: 1234, timestamp: '2026-12-05' }),
  getAllPools: vi.fn().mockResolvedValue({
    pools: [
      {
        id: 1,
        pool_id: 'xlm-usdc',
        token_a: 'XLM',
        token_b: 'USDC',
        reserve_a: 10,
        reserve_b: 20,
        total_liquidity: 30,
        lp_token_supply: 40,
        created_at: '',
        updated_at: '',
      },
    ],
    count: 1,
  }),
}));

describe('Home', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the swap interface and pool data', async () => {
    render(<Home />);

    expect(screen.getByRole('heading', { name: 'Swap Tokens' })).toBeInTheDocument();
    expect(await screen.findByText('$1,234')).toBeInTheDocument();
  });

  it('requires wallet connection before swap', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getAllByRole('button', { name: 'Swap' }).at(-1)!);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Please connect your wallet first',
    );
  });

  it('rejects a swap with identical tokens', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole('button', { name: 'Connect Wallet' }));
    await screen.findByRole('button', { name: /GABCDE/ });
    await user.selectOptions(
      screen.getAllByRole('combobox')[0],
      'USDC',
    );
    const amountInputs = screen.getAllByRole('spinbutton');
    await user.type(amountInputs[0], '10');
    await user.type(amountInputs[1], '10');
    await user.click(screen.getAllByRole('button', { name: 'Swap' }).at(-1)!);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Choose two different tokens',
    );
  });

  it('validates liquidity amounts', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole('button', { name: 'Liquidity' }));
    await user.click(screen.getByRole('button', { name: 'Add Liquidity' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Please connect your wallet first',
    );
  });

  it('validates LP removal amounts', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole('button', { name: 'Liquidity' }));
    await user.click(screen.getByRole('button', { name: 'Remove Liquidity' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Please connect your wallet first',
    );
  });
});
