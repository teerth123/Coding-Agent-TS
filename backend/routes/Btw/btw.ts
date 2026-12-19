import { Router } from "express";
import { db } from "../../src/prisma/db";
import { callLLM } from "../../../Agent/Tools/index";
import { tools } from "../../../Agent/Tools/schema.tools";
import type { msgType } from "../../src/Queues/document.queue";
import type { JsonArray } from "@prisma/orm-framework/utils/json";
import { authMiddleware, type myReq } from "../../middleware/z.middleware";

export const btwRouter = Router();

// GET /btw?sessionId=3&question=how+long+will+this+take
// quick side question about a session: one plain llm call, no agent loop, nothing is saved
btwRouter.get("/", authMiddleware, async (req, res) => {
  try {
    const sessionId = Number(req.query.sessionId);
    const question = req.query.question;

    if (!Number.isInteger(sessionId) || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        msg: "sessionId (number) and question are required",
        status: "-",
      });
    }

    // only the owner can ask about a session
    const session = await db.orm.public!.Session!.where({ id: sessionId, userId: (req as myReq).id! }).first();
    if (!session) {
      return res.status(404).json({
        msg: "sessionid not found",
        status: "-",
      });
    }

    // the same checkpointed messages the agent is working with
    const rows = await db.orm.public!.Message!.where({ sessionId: sessionId })
      .select("role", "content", "toolCalls", "toolId")
      .orderBy([(el) => el.id.asc()])
      .all()
      .toArray();

    const history: msgType[] = rows.map((row): msgType => {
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

    history.push({ role: "user", content: question });

    // one plain llm call, the same helper the agent uses, but no loop and no tool execution
    const result = await callLLM(history as any, tools);
    const content = result.choices[0]?.message.content;

    return res.json({
      sessionId,
      answer: typeof content === "string" ? content : null,
      status: "+",
    });
  } catch (e) {
    console.error("btw failed", e);
    return res.status(500).json({
      msg: "something went wrong",
      status: "-",
    });
  }
});
