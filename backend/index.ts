import express from "express"
import {agenticLoop} from "../Agent/index"

const app = express()
app.use(express.json())

app.post("/agent", async(req, res)=>{
    const {prompt, agentRunId} = req.body

    let history = []

    if(agentRunId){
        // here we make db call and we will do history = await db.orm.AgentRuns where id = agentRunId
    }
    else{
        history.push({
            role:"system",
            content:"you are helpful coding agent with tools running in sandboxed env, so your changes vanishes if you dont use git toolcalls"
        })
    }

    history.push( // we should push back every new prompt which we werent doing previously
        {
            role:"user",
            content:prompt
        }
    )

    const result = await agenticLoop(history, 0)

    return res.json({
        "msg":result
    })

})

app.listen(3000, ()=>{console.log("BE server running on 3k")})