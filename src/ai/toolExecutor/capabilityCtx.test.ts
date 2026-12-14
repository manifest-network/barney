import { expect, it, vi } from 'vitest';
import type { CosmosClientManager, EventTransport } from '@manifest-network/manifest-sdk';
import { getReadClient } from '../../api/readClient';
import { buildBarneyCtx } from './capabilityCtx';
import type { SigningContext } from './types';

vi.mock('../../api/readClient', () => ({ getReadClient: vi.fn() }));

it('threads authentication and event capabilities without minting a token', async () => {
  const query = {};
  vi.mocked(getReadClient).mockResolvedValue({ query } as Awaited<ReturnType<typeof getReadClient>>);
  const chain = {} as CosmosClientManager;
  const providerAuth = { providerToken: vi.fn(), leaseDataToken: vi.fn() };
  const signing = { providerAuth } as unknown as SigningContext;
  const events = {} as EventTransport;

  const ctx = await buildBarneyCtx(chain, signing, { events });
  expect(ctx).toMatchObject({ chain, query, providerAuth, events });
  expect(providerAuth.providerToken).not.toHaveBeenCalled();
});
