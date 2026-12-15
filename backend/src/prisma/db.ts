import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };
import { type msgType } from '../Queues/document.queue.js';

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});

// saves the messages given to it, one row each, in the order given
export async function saveMessages(
  msgs: msgType[],
  sessionId: number,
  runId: number,
): Promise<void> {
  for (const m of msgs) {
    await db.orm.public!.Message!.create({
      sessionId: sessionId,
      runId: runId,
      role: m.role,
      content: m.content ?? null,
      toolId: m.toolCallId ?? null,
      ...(m.toolCalls ? { toolCalls: m.toolCalls } : {}),
    });
  }
}