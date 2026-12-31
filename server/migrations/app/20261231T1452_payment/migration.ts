#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/906ee0f0e3f22e7af5e2243bb05c98ac4a8732c2ac5a1d7940d192342eea42ec/contract';
import endContract from '../../snapshots/906ee0f0e3f22e7af5e2243bb05c98ac4a8732c2ac5a1d7940d192342eea42ec/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/db563b7e4d22600d487023a7a4a7e73de5a25265d3f8071dc2e2d47f67ff4d15/contract';
import startContract from '../../snapshots/db563b7e4d22600d487023a7a4a7e73de5a25265d3f8071dc2e2d47f67ff4d15/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('paid_at', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('payment_session_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
