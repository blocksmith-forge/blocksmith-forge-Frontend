import { expect, test } from '@playwright/test';

const noSubmissionNotice =
  'AMM transaction execution is not configured. No transaction was submitted.';

test('connects a wallet and safely validates AMM actions', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'freighter', {
      configurable: true,
      value: true,
    });

    let allowed = false;
    window.addEventListener('message', (event) => {
      const request = event.data as {
        messageId?: number;
        source?: string;
        type?: string;
      };
      if (request.source !== 'FREIGHTER_EXTERNAL_MSG_REQUEST') return;

      let payload: Record<string, unknown> = {};
      switch (request.type) {
        case 'REQUEST_ALLOWED_STATUS':
          payload = { isAllowed: allowed };
          break;
        case 'SET_ALLOWED_STATUS':
          allowed = true;
          payload = { isAllowed: true };
          break;
        case 'REQUEST_NETWORK_DETAILS':
          payload = {
            networkDetails: {
              network: 'TESTNET',
              networkUrl: 'https://horizon-testnet.stellar.org',
              networkPassphrase: 'Test SDF Network ; September 2015',
            },
          };
          break;
        case 'REQUEST_ACCESS':
          payload = { publicKey: 'GABCDEFGHIJKLMNOPQRSTUVWX' };
          break;
        case 'REQUEST_CONNECTION_STATUS':
          payload = { isConnected: true };
          break;
      }

      window.postMessage(
        {
          source: 'FREIGHTER_EXTERNAL_MSG_RESPONSE',
          messagedId: request.messageId,
          ...payload,
        },
        window.location.origin,
      );
    });
  });

  await page.route('**/api/pools', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ pools: [], count: 0 }),
    }),
  );
  await page.route('**/api/volume/24h', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        totalVolume24h: 0,
        timestamp: new Date().toISOString(),
      }),
    }),
  );

  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Swap Tokens' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Connect Wallet' }).click();
  await expect(page.getByRole('button', { name: /GABCDE/ })).toBeVisible();

  await page.getByLabel('From amount').fill('1');
  await page
    .getByRole('region', { name: 'Swap Tokens' })
    .getByRole('button', { name: 'Swap' })
    .click();
  await expect(page.getByText(noSubmissionNotice)).toBeVisible();

  await page.getByRole('button', { name: 'Liquidity' }).click();
  await page.getByLabel('Token A amount').fill('1');
  await page.getByLabel('Token B amount').fill('2');
  await page.getByRole('button', { name: 'Add Liquidity' }).click();
  await expect(page.getByText(noSubmissionNotice)).toBeVisible();

  await page.getByLabel('LP Token Amount').fill('1');
  await page.getByRole('button', { name: 'Remove Liquidity' }).click();
  await expect(page.getByText(noSubmissionNotice)).toBeVisible();
});
