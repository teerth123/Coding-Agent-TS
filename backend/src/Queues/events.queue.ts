import { QueueEvents } from "bullmq"
import {db} from "../prisma/db"

export const qEvents = new QueueEvents("testing")

qEvents.on("error",  err => {
    return `found error - ${err}` 
})

qEvents.on("completed", async({jobId, returnvalue})=>{
    if(["Pending", "InProgress", "Done", "Failed"].includes(returnvalue.status)){
        await db.orm.public.Run!.where({id:Number(returnvalue.runId)})
        .update({status:returnvalue.status})
    }
})

