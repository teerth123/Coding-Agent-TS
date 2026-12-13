import express from "express";
import { agenticLoop } from "../Agent/index";
import { db } from "./src/prisma/db";
import { Queue } from "bullmq";
import type { JsonArray } from "@prisma/orm-framework/utils/json";

const app = express();
app.use(express.json());

if (!Bun.env.REDIS_URL) {
  throw new Error("redis url not found");
}
if (!Bun.env.UPSTASH_REDIS_PASSWORD) {
  throw new Error("UPSTASH_REDIS_PASSWORD not found");
}

const myQ = new Queue("testing", {
  connection: {
    host: Bun.env.REDIS_URL,
    port: 6379,
    password: Bun.env.UPSTASH_REDIS_PASSWORD,
    tls: {},
  },
});

app.post("/agent", async (req, res) => {
  const { prompt, sessionId } = req.body;

  let history: msgType[] = [];
  // messages that come from this request and must be saved before the agent runs
  const newMessages: msgType[] = [];
  let session: { id: number };

  if (!sessionId) {
    session = await db.orm.public!.Session!.create({
      name: prompt,
    });

    const systemMsg = {
      role: "system" as const,
      content:
        "you are helpful coding agent with tools running in sandboxed env, so your changes vanishes if you dont use git toolcalls",
    };
    const userMsg = { role: "user" as const, content: prompt };
    history = [systemMsg, userMsg];
    newMessages.push(systemMsg, userMsg);
  } else {
    const existingSession = await db.orm
      .public!.Session!.where({ id: Number(sessionId) })
      .first();

    if (!existingSession) {
      return res.status(404).json({
        msg: "sessionid not found",
      });
    }
    session = existingSession;

    // load every saved message of this session, in the order they were saved
    const rows = await db.orm.public!.Message!.where({
      sessionId: session.id,
    })
      .select("role", "content", "toolCalls", "toolId")
      .orderBy([(el) => el.id.asc()])
      .all()
      .toArray();

    const formattedMessages = rows.map((row): msgType => {
      if (row.role === "tool")
        return { role: "tool", content: row.content, toolCallId: row.toolId };
      if (row.toolCalls)
        return {
          role: "assistant",
          content: row.content,
          toolCalls: row.toolCalls as JsonArray,
        };
      return { role: row.role as msgType["role"], content: row.content };
    });

    const userMsg = { role: "user" as const, content: prompt };
    history = [...formattedMessages, userMsg];
    newMessages.push(userMsg);
  }

  const run = await db.orm.public!.Run!.create({
    sessionId: session.id,
    userPrompt: prompt,
    status: "Pending",
  });

  await saveMessages(newMessages, session.id, run.id);

  const result = await agenticLoop(
    history,
    0,
    saveMessages,
    session.id,
    run.id,
  );

  addJobs(history, 0, saveMessages, String(session.id));

  return res.json({
    msg: result,
    sessionId: session.id,
  });
});

app.listen(3000, () => {
  console.log("BE server running on 3k");
});

// saves the messages given to it, one row each, in the order given
async function saveMessages(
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

async function addJobs(
  history: msgType[],
  depth: number,
  saveMessages: Function,
  sessionId: string,
) {
  await myQ.add(`${sessionId}`, {
    history: history,
    depth: depth,
    saveMessages: saveMessages,
    sessionId,
  });
}

interface msgType {
  role: "system" | "user" | "assistant" | "tool" | "developer";
  content: string | null;
  toolCalls?: JsonArray;
  toolCallId?: string | null;
}
