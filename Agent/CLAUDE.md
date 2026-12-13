so my idea here is that whenever we are calling AgenticLoop we will pass the parameter for depth
if its 0, then its very first call and not from some subAgent, if its 1 then its from some subAgent

we can keep the variable active inside agenticLoop, so whenever we get 1 it will be incremented inside. This way we can keep track of depth from top(very first human prompt)


we are missing checkpointing too


1. checkpointing
2. redis, message queue
3. db, auth, etc


different types of agents - 
1. special agents(expert agents) - video editing, browser use etc
2. computer use agent
3. long running agents(autonomous, durable) - dots, grok bot, etc
4. multiAgent - agents playing multiple roles(tester, developer, researcher)
4. multiplayer - has their own identity and can interact with many people  - Slack bots, discord bots
5.  




