// i might have to write the return type somewhere globally
export interface workerReturnType{
    sessionId:number,
    runId:number,
    error?:string,
    status:string
} // i used to do this for api calls - if no error then pass - "msg":"something", "status":"+", if any errors then  - "error":"string(e)", "status""-", should i do add optional params like this