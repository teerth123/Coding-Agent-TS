import { Router } from "express";
import { db } from "../../src/prisma/db";
import { type msgType } from "../../src/Queues/document.queue";
import { saveMessages } from "../../src/prisma/db";
import { addJobs } from "../../src/Queues/document.queue";
import type { JsonArray } from "@prisma/orm-framework/utils/json";
import { authMiddleware, type myReq } from "../../middleware/z.middleware";

export const agentRouter = Router();

if (!Bun.env.REDIS_URL) {
  throw new Error("redis url not found");
}
if (!Bun.env.UPSTASH_REDIS_PASSWORD) {
  throw new Error("UPSTASH_REDIS_PASSWORD not found");
}

agentRouter.post("/", authMiddleware, async (req, res) => {
  const { prompt, sessionId } = req.body;
  const userId = (req as myReq).id!;

  let history: msgType[] = [];
  const newMessages: msgType[] = [];
  let session: { id: number };

  // reuse the session only if this user owns it; otherwise a new session is created
  const existingSession = sessionId
    ? await db.orm
        .public!.Session!.where({ id: Number(sessionId), userId: userId })
        .first()
    : null;

  if (!existingSession) {
    session = await db.orm.public!.Session!.create({
      name: prompt,
      userId: userId,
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
    session = existingSession;

    // load every saved message of this session, in the order they were saved
    const rows = await db.orm
      .public!.Message!.where({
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

  await addJobs(history, 0, session.id, run.id);

  return res.json({
    msg: "work will take place in a moment...",
    sessionId: session.id,
    runId: run.id,
  });
});

// sidebar: every session this user owns, newest first
agentRouter.get("/sessions", authMiddleware, async (req, res) => {
  const userId = (req as myReq).id;
  if (!userId) {
    return res.status(401).json({
      msg: "not authenticated",
      status: "-",
    });
  }

  try {
    const sessions = await db.orm
      .public!.Session!.where({
        userId: userId,
      })
      .select("id", "name")
      .orderBy([(el) => el.id.desc()])
      .all()
      .toArray();

    return res.json({
      sessions,
      status: "+",
    });
  } catch (e) {
    console.error("list sessions failed", e);
    return res.status(500).json({
      msg: "something went wrong",
      status: "-",
    });
  }
});
