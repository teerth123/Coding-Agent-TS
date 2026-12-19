import { Router } from "express";
import { db } from "../../src/prisma/db";
import { authMiddleware, type myReq } from "../../middleware/z.middleware";

export const sessionsRouter = Router();

// chat view: the messages of one session, in the order they were saved
sessionsRouter.get("/sessions/:id/messages", authMiddleware, async (req, res) => {
  try {
    const userId = (req as myReq).id!;
    const sessionId = Number(req.params.id);

    const session = await db.orm.public!.Session!.where({ id: sessionId, userId: userId }).first();
    if (!session) {
      return res.status(404).json({ msg: "sessionid not found", status: "-" });
    }

    const messages = await db.orm.public!.Message!.where({ sessionId: sessionId })
      .select("id", "runId", "role", "content", "toolCalls", "createdAt")
      .orderBy([(el) => el.id.asc()])
      .all()
      .toArray();

    return res.json({ sessionId, messages, status: "+" });
  } catch (e) {
    console.error("list messages failed", e);
    return res.status(500).json({ msg: "something went wrong", status: "-" });
  }
});

// status line: where a run is, and its final answer once it is Done
sessionsRouter.get("/runs/:id", authMiddleware, async (req, res) => {
  try {
    const userId = (req as myReq).id!;
    const runId = Number(req.params.id);

    const run = await db.orm.public!.Run!.where({ id: runId }).first();
    if (!run) {
      return res.status(404).json({ msg: "run not found", status: "-" });
    }

    // the run must belong to a session this user owns
    const session = await db.orm.public!.Session!.where({ id: run.sessionId, userId: userId }).first();
    if (!session) {
      return res.status(404).json({ msg: "run not found", status: "-" });
    }

    // the final answer is the last plain assistant message of this run (no tool calls)
    const replies = await db.orm.public!.Message!.where({ runId: runId, role: "assistant" })
      .select("content", "toolCalls")
      .orderBy([(el) => el.id.desc()])
      .all()
      .toArray();
    const answer = replies.find((m) => !m.toolCalls && m.content)?.content ?? null;

    return res.json({
      runId,
      sessionId: run.sessionId,
      userPrompt: run.userPrompt,
      status: run.status,
      answer,
    });
  } catch (e) {
    console.error("get run failed", e);
    return res.status(500).json({ msg: "something went wrong", status: "-" });
  }
});
