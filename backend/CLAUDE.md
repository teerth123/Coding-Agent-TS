1. I have to pass the memory from outside, the problem I was thinking was is that - how can i pass it from backend, I have to first install openrouter sdk for that, ultimately the decision I made is just passing single json instead of making it chatMessages from openrouter
2. subagents concept is too broad --> i want to implement multiagent orchestration, for that I need to allow creating subagents by subagents. For this I need to count depth every time. 
3. There are so many things like catching the bug or error introduced due to wrong input and timeout and such things, also auth and all , so its a lot of polishing work is remaining
4. the subagents can be maintained by creating a state for agents. This state can contain the depth of agents, if curDepth > maxDepth then we can add conditions that can prevent creating multiple subagents. I don't think we have state like object right now in our project. 
5. the github token we are using in this project is fine grained not classic. Access given is -

### Whats remaining

#### Polishing
1. auth, try catch

#### Imp
1. compaction, summarization, depth - multiagent orchestration
2. Checkpointing, Temporal(durable agents)



This project is built in stages. 
Stage 1) Agentic Loop
just while loop that makes multiple calls to llm and performs tasks with single bash tool. 
Stage 2) Better Agent
Fewer better tools >> many basic or useless tools
Stage 3) sandboxing usingn E2B
not done yet
Stage 4) context engineering
subagents, compaction, summarization
Stage 5) Github
commit statuses, contents, issues, PR these 4 read and write permissions are given via PAT, used PAT cuz its for personal project, oauth or github apps are better ways to make it production ready or commercialise. 


1. Yeah, I have to consume a lot of stuff from langchain people, their YT and twitter posts are so much resourceful. 


----------------------------------------------------------------------
Date -  Dec 13th 
I originally thought that as my personal project I want to start small, no need to have multiple tables like messageTable, runsTable and sessionsTable. But it seems like its production grade practice to follow. No benefit of stuffing everything inside single table.

Sessions - Comparable to chatPages from assistants(gpt.com, claude.ai web assistants) so every session will have multilpe messages from users, no relation time.

Runs - for single prompt from user the llm might make multiple tool calls, multiple iterations of ReAct loop. So more tools calls not just single set of toolcalls, instead multiple sets of multiple tool calls. 

Messages - single message, assistant messages can have multiple tool call requests, 

Look at the contract.prisma file - context engineering related thoughts are mentioned in the file. I might not implement it in here for now. 

-----------------

Date - 15th Dec 2026
oh boi!! I kinda feel it was all easy!!
Just tested and its working as expected. 
Basic thigns are remaining like - 


1. auth
2. global sandbox kill
3. notifying user/status GET endpoing 

----LESS IMP THINGS----
1. error event is not logging on 
2. need to test with multiple workers
3. web ui