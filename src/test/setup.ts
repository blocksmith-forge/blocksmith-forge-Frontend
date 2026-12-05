import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3001';
process.env.NEXT_PUBLIC_STELLAR_NETWORK = 'testnet';
process.env.NEXT_PUBLIC_AMM_CONTRACT_ID = '';

afterEach(() => cleanup());
