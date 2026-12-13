//sandboxing e2b
//memory management from the outside -- done
//subagents  -- done

import { OpenRouter } from "@openrouter/sdk";
import { type ChatToolMessage, type ChatFunctionTool, type ChatMessages, type ChatToolCall, messagesSearchModelsServerToolToJSON } from "@openrouter/sdk/models";
import {bashTool, callLLM, readFile, writeFile, editFile, subAgent, githubTool} from "./Tools/index"
import {Sandbox} from "@e2b/code-interpreter";
import {tools} from "./Tools/schema.tools"

// const E2B_API_KEY = process.env.E2B_API_KEY
// if(!E2B_API_KEY){
//     throw new Error("e2b api not found")
// }

export const box = await Sandbox.create({
    apiKey:""
})


const openrouter_api_key = process.env.OPENROUTER_API_KEY
// if(!openrouter_api_key){
//     throw new Error("openrouter api not found")
// }
export const openrouter = new OpenRouter({
    apiKey:"",
})


const toolMapRegistry = {
    "bashTool":bashTool,
    "readFile":readFile, 
    "writeFile":writeFile, 
    "editFile":editFile,
    "subAgent":subAgent,
    "githubTool":githubTool
}

async function toolsRouter(
  toolcall: ChatToolCall, 
  curDepth:number,
  callback:Function,
  sessionId:number,
  runId:number
): Promise<ChatToolMessage> {

  let isResolved = false;
    console.log(" ------ " + toolcall.function.name + " ------ " )
    
    let timeLimit = 5000
    if(toolcall.function.name == "subAgent"){
        timeLimit = 300000
    }


  return new Promise<ChatToolMessage>(async (resolve, reject) => {

    const timer = setTimeout(() => {
      if (!isResolved) {
        isResolved = true;

        return resolve({
          role: "tool",
          toolCallId: toolcall.id,
          content: JSON.stringify({
            stderr: `timed out, taking longer than ${timer} secs`
          })
        });
      }
    }, timeLimit);

    try {
      const args = JSON.parse(toolcall.function.arguments);

      const Tool =
        toolMapRegistry[
          toolcall.function.name as keyof typeof toolMapRegistry
        ];
    
      if(toolcall.function.name=="subAgent"){
        args['depth']=curDepth,
        args['callback'] = callback
        args['sessionId'] = sessionId
        args['runId'] = runId
      }
      if(curDepth > 5 && toolcall.function.name=="subAgent"){
        resolve({
            role:"tool", // i think this should be developer
            toolCallId:toolcall.id,
            content:"maxDepth has reached, cannot invoke further sub-agents"
        })
        return 
      }
      const result = await Tool(args);

      if (isResolved) {
        return;
      }

      isResolved = true;
      clearTimeout(timer);

      resolve({
        role: "tool",
        toolCallId: toolcall.id,
        content: JSON.stringify(result)
      });

    } catch (error) {
      if (isResolved) {
        return;
      }

      isResolved = true;
      clearTimeout(timer);

      reject(error);
    }
  });
}

export async function agenticLoop(history:unknown[], depth:number, callback:Function, sessionId:number, runId:number){

    const maxIterations = 25
    let currentIterations = 0
    let isFinished = false    
    
    const messages = history as ChatMessages[]
    // everything before this index is already in the database (or is the prompt the backend saved)
    let savedUpTo = messages.length

    while(currentIterations < maxIterations && !isFinished){
        let passingTools = tools
        if(depth > 4){
            passingTools = tools.filter((el) => "function" in el && el.function.name !== "subAgent")
        } 
        const result = await callLLM(messages, passingTools)

        const choice =  result.choices[0]

        if(!choice){
            throw new Error("expected choice")
        }

        const toolCalls = choice.message.toolCalls
        
        
        if(!toolCalls || toolCalls.length === 0){
            isFinished = true
            break
        }        

        
        for(const toolCall of toolCalls){
          let result
          if(toolCall.function.name=="subAgent"){
            if(depth>4){
              result = {role:"tool", content:"max depth reached, cannot invoke subAgents further", toolCallId:toolCall.id} as ChatToolMessage
            } 
            else result = await toolsRouter(toolCall, depth+1, callback, sessionId, runId)
          } //here we can pass the depth+1 so subAgent tool will also have this as reference
          else result = await toolsRouter(toolCall, depth, callback, sessionId , runId)
          messages.push(result)
          console.log(result)
        }
        //saving snapshots
        if (depth==0) {
          await callback(messages.slice(savedUpTo), sessionId, runId) //saving is not allowed for subAgents as it can deflect the main agent in next runs
          savedUpTo = messages.length
        }
    }

    if(depth==0){
        const killingAfterUse = await box.kill()
        console.log("this is end of the sanbox" + killingAfterUse)
    }

    //saving snapshot for last message
    if(depth==0) {
      await callback(messages.slice(savedUpTo), sessionId, runId)
      savedUpTo = messages.length
    }
        

    const lastMessage = messages[messages.length -1]?.content
    console.log(lastMessage)
    return lastMessage
}