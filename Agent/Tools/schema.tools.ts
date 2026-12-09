import { type ChatFunctionTool } from "@openrouter/sdk/models"

export const tools:ChatFunctionTool[] = [
    {
        type:"function",
        function:{
            name:"bashTool",
            description:"bash tool to read, write, edit files and change directory everything",
            parameters:{
                type:"object",
                properties:{
                    command:{
                        type:"string",
                        description:"command for bash tool to execute"
                    }
                },
                required:["command"]
            },
        } ,
    },
    {
        type:"function",
        function:{
            name:"readFile",
            description:"to read content of the file , use this tool call",
            parameters:{
                type:"object",
                properties:{
                    fileName:{
                        type:"string",
                        description:"enter the filename or filepath both works"
                    }
                },
                required:["fileName"]
            },
        } ,
    },
    {
        type:"function",
        function:{
            name:"editFile",
            description:"to edit a file pass unique identifiable value and new value string to replace with ",
            parameters:{
                type:"object",
                properties:{
                    fileName:{
                        type:"string",
                    },
                    uniqueValue:{
                        type:"string",
                        description:"uniquely identifiable string to search and replace"
                    },
                    newValue:{
                        type:"string",
                        description:"new value to replace the old existing snippet of file"
                    }
                },
                required:["fileName", "uniqueValue", "newValue"]
            },
        } ,
    },
    {
        type:"function",
        function:{
            name:"writeFile",
            description:"to write new file or write existing file completely from scratch, pass fileName and content as params",
            parameters:{
                type:"object",
                properties:{
                    fileName:{
                        type:"string",
                    },
                    content:{
                        type:"string",
                    }
                },
                required:["fileName", "content"]
            },
        } ,
    },
    {
        type:"function",
        function:{
            name:"subAgent",
            description:"to delegate a task to subagent, subagent works completely on its own, it doesnt have any relevant context about the prior work, you give it a detailed prompt, it hands over you the output",
            parameters:{
                type:"object",
                properties:{
                    prompt:{
                        type:"string",
                    }
                },
                required:["prompt"]
            },
        } ,
    },
    {
        type:"function",
        function:{
            name:"githubTool",
            description:"github actions: clone, pull, createBranch, push (commits all changes and pushes the branch), createPR, listPRs, listIssues, getIssue, commentIssue. Authentication is handled automatically, never ask for or pass a token. Never push to main, always createBranch first, push that branch, then createPR.",
            parameters:{
                type:"object",
                properties:{
                    action:{
                        type:"string",
                        enum:["clone","pull","createBranch","push","createPR","listPRs","listIssues","getIssue","commentIssue"],
                        description:"which github action to run"
                    },
                    repo:{
                        type:"string",
                        description:"repo in the form owner/name, needed for clone, createPR, listPRs, listIssues, getIssue, commentIssue"
                    },
                    dir:{
                        type:"string",
                        description:"local folder of the cloned repo, needed for pull, createBranch, push"
                    },
                    branch:{
                        type:"string",
                        description:"branch name, needed for createBranch, push, createPR"
                    },
                    message:{
                        type:"string",
                        description:"commit message, needed for push"
                    },
                    title:{
                        type:"string",
                        description:"pull request title, needed for createPR"
                    },
                    body:{
                        type:"string",
                        description:"pull request description or issue comment text"
                    },
                    base:{
                        type:"string",
                        description:"branch the pull request merges into, default main"
                    },
                    issueNumber:{
                        type:"number",
                        description:"issue number, needed for getIssue and commentIssue"
                    }
                },
                required:["action"]
            },
        } ,
    },
]