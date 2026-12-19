import express from "express";
import "./src/Queues/events.queue";
import { agentRouter } from "./routes/Agent/routes.agent";
import { authRouter } from "./routes/Auth/auth";
import { btwRouter } from "./routes/Btw/btw";
import { sessionsRouter } from "./routes/Sessions/sessions";
import cors from "cors"

const app = express();
app.use(express.json());
app.use(cors());

app.use("/agent", agentRouter)
app.use("/auth", authRouter)
app.use("/btw", btwRouter)
app.use(sessionsRouter)

app.listen(5000, () => {
  console.log("BE server running on 5k");
});

