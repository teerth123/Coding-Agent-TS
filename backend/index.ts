import express from "express";
import "./src/Queues/events.queue";
import { db } from "./src/prisma/db";
import { addJobs, type msgType } from "./src/Queues/document.queue";
import type {JsonArray} from "@prisma/orm-framework/utils/json";
import { saveMessages } from "./src/prisma/db";

const app = express();
app.use(express.json());

if (!Bun.env.REDIS_URL) {
  throw new Error("redis url not found");
}
if (!Bun.env.UPSTASH_REDIS_PASSWORD) {
  throw new Error("UPSTASH_REDIS_PASSWORD not found");
}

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

  // const result = await agenticLoop(
  //   history,
  //   0,
  //   saveMessages,
  //   session.id,
  //   run.id,
  // );

  await addJobs(history, 0, session.id,run.id);

  return res.json({
    msg: "work will take place in a moment...",
    sessionId: session.id,
    runId:run.id
  });
});

app.listen(3000, () => {
  console.log("BE server running on 3k");
});

