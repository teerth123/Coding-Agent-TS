import { Worker, Job } from "bullmq";
import {db} from "../prisma/db"
import { agenticLoop } from "../../../Agent";
import { saveMessages } from "../prisma/db";
import { type workerReturnType } from "../load";
import { connection } from "../Queues/document.queue"

const worker = new Worker("testing",async(job:Job)=>{// i tried using myQ in place of "testing" here
    const {sessionId, runId, history, depth} = job.data
    try{
        if(!sessionId ||  !runId ||  !history || depth==null) {
            throw new Error("input params are invalid")
        }
    
        await db.orm.public.Run.where({id:Number(runId)}).update({status:"InProgress"})

        const result = await agenticLoop(history,depth,saveMessages,Number(sessionId),Number(runId))

        await db.orm.public.Run.where({id:Number(runId)}).update({status:"Done"})

        return {
            sessionId:sessionId,
            runId:runId,
            status:"Done"
        }satisfies workerReturnType
            // i dont know whether i should pass an object or normal string
    }catch(e){
        await db.orm.public.Run.where({id:Number(runId)}).update({status:"Failed"}) 
        throw new Error(String(e))
        
        // return {
        //     sessionId:sessionId,
        //     runId:runId,
        //     status:"Failed",
        //     error:`${e}`
        // }
    }
}, {connection})


// worker.run()