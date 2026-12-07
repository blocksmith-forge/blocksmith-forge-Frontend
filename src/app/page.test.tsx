import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAllPools } from '../lib/api';
import Home from './page';

const walletMocks = vi.hoisted(() => {
  class MockWalletError extends Error {
    constructor(
      public readonly code: string,
      message: string,
      public readonly network?: string,
    ) {
      super(message);
    }
  }

  return {
    WalletError: MockWalletError,
    connectWallet: vi.fn(),
    disconnectWallet: vi.fn(),
    inspectWallet: vi.fn(),
  };
});

vi.mock('../lib/freighter', () => ({
  ...walletMocks,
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
    walletMocks.inspectWallet.mockResolvedValue({ status: 'disconnected' });
    walletMocks.connectWallet.mockResolvedValue('GABCDEFGHIJKLMNOPQRSTUVWX');
  });

  it('renders the swap interface and pool data', async () => {
    render(<Home />);

    expect(
      screen.getByRole('heading', { name: 'Swap Tokens' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('1,234')).toBeInTheDocument();
  });

  it('requires wallet connection before swap', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getAllByRole('button', { name: 'Swap' }).at(-1)!);
    expect(
      screen.getByText('Please connect your wallet first'),
    ).toBeInTheDocument();
  });

  it('rejects a swap with identical tokens', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(
      await screen.findByRole('button', { name: 'Connect Wallet' }),
    );
    await screen.findByRole('button', { name: /GABCDE/ });
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'From token' }),
      'USDC',
    );
    await user.type(
      screen.getByRole('spinbutton', { name: 'From amount' }),
      '10',
    );
    await user.click(screen.getAllByRole('button', { name: 'Swap' }).at(-1)!);

    expect(screen.getByText('Choose two different tokens')).toBeInTheDocument();
  });

  it('communicates wallet connection errors without pretending to connect', async () => {
    const user = userEvent.setup();
    walletMocks.connectWallet.mockRejectedValue(
      new walletMocks.WalletError(
        'not-installed',
        'Freighter was not detected.',
      ),
    );
    render(<Home />);

    await user.click(
      await screen.findByRole('button', { name: 'Connect Wallet' }),
    );

    expect(
      await screen.findByText(/Freighter was not detected/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Connect Wallet' }),
    ).toBeEnabled();
  });

  it('makes demo-only quote and wallet data explicit', async () => {
    render(<Home />);

    expect(await screen.findByText(/Demo interface only/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Quote unavailable')).toBeDisabled();
    expect(screen.queryByText(/Balance: Demo/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('From amount')).toBeInTheDocument();
    expect(
      within(
        screen.getByRole('group', { name: 'Choose an AMM action' }),
      ).getByRole('button', { name: 'Swap' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('announces when Freighter is on the wrong network', async () => {
    walletMocks.inspectWallet.mockResolvedValue({
      status: 'wrong-network',
      network: 'PUBLIC',
    });
    render(<Home />);

    expect(
      await screen.findByText(/Freighter is on PUBLIC/),
    ).toBeInTheDocument();
  });

  it('shows an explicit empty state when no pools are returned', async () => {
    vi.mocked(getAllPools).mockResolvedValue({ pools: [], count: 0 });
    render(<Home />);

    expect(
      await screen.findByText(
        'No pools are currently returned by the pool API.',
      ),
    ).toBeInTheDocument();
  });

  it('validates liquidity amounts', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole('button', { name: 'Liquidity' }));
    await user.click(screen.getByRole('button', { name: 'Add Liquidity' }));
    expect(
      screen.getByText('Please connect your wallet first'),
    ).toBeInTheDocument();
  });

  it('validates LP removal amounts', async () => {
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole('button', { name: 'Liquidity' }));
    await user.click(screen.getByRole('button', { name: 'Remove Liquidity' }));
    expect(
      screen.getByText('Please connect your wallet first'),
    ).toBeInTheDocument();
  });

  it.each(['swap', 'add liquidity', 'remove liquidity'])(
    'does not claim a %s transaction was submitted',
    async (action) => {
      const user = userEvent.setup();
      render(<Home />);

      await user.click(
        await screen.findByRole('button', { name: 'Connect Wallet' }),
      );
      await screen.findByRole('button', { name: /GABCDE/ });

      if (action === 'swap') {
        await user.type(
          screen.getByRole('spinbutton', { name: 'From amount' }),
          '1',
        );
        await user.click(
          screen.getAllByRole('button', { name: 'Swap' }).at(-1)!,
        );
      } else {
        await user.click(screen.getByRole('button', { name: 'Liquidity' }));
        if (action === 'add liquidity') {
          await user.type(
            screen.getByRole('spinbutton', { name: 'Token A amount' }),
            '1',
          );
          await user.type(
            screen.getByRole('spinbutton', { name: 'Token B amount' }),
            '2',
          );
          await user.click(
            screen.getByRole('button', { name: 'Add Liquidity' }),
          );
        } else {
          await user.type(
            screen.getByRole('spinbutton', { name: 'LP Token Amount' }),
            '1',
          );
          await user.click(
            screen.getByRole('button', { name: 'Remove Liquidity' }),
          );
        }
      }

      expect(
        await screen.findByText(
          'AMM transaction execution is not configured. No transaction was submitted.',
        ),
      ).toBeInTheDocument();
    },
  );
});
