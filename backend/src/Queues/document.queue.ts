import type { JsonArray } from "@prisma/orm-framework/utils/json";
import { Queue } from "bullmq";
import IORedis from "ioredis"

export async function addJobs(
  history: msgType[],
  depth: number,
  sessionId: number,
  runId: number,
) {
  await myQ.add(
    `${runId}`, 
    {history: history,depth: depth,sessionId,runId},
    {jobId:`runId-${runId}`}  
  );
}

export interface msgType {
  role: "system" | "user" | "assistant" | "tool" | "developer";
  content: string | null;
  toolCalls?: JsonArray;
  toolCallId?: string | null;
}
export const connection = new IORedis(Bun.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

export const myQ = new Queue("testing", {
  connection,
});
