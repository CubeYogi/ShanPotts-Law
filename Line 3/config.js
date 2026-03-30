const dotenv = require('dotenv');
dotenv.config();

const config = {
    port: process.env.PORT || 3978,
    domain : process.env.DOMAIN,
    Bot_Id : process.env.BOT_ID,
    Tenant_Id : process.env.TENANT_ID,
    Secret_Bot_Password : process.env.BOT_SECRET,
    Base_Path : process.env.BASE_PATH
}

const Call_Queue_Ids = {
    GovtOff_CallQueue : process.env.GOVT_OFF_CALLQUEUE
}


const callFlows = {
    incomingCallLog : process.env.INCOMING_CALL_FLOW
}


const CallSessions = {}

module.exports = { config, Call_Queue_Ids, CallSessions, callFlows };