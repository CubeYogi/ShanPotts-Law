const dotenv = require('dotenv');
dotenv.config();

const config = {
    port: process.env.PORT || 8080,
    domain : process.env.DOMAIN,
    Bot_Id : process.env.BOT_ID,
    Tenant_Id : process.env.TENANT_ID,
    Secret_Bot_Password : process.env.BOT_SECRET,
    Base_Path : process.env.BASE_PATH,
    Prompt_Url : process.env.PROMPT_URL,
    acs_cs : process.env.ACS_CONNECTION_STRING,
    case_status_link : process.env.CASE_STATUS_LINK,
    booking_link : process.env.BOOKING_LINK,
    call_log_table : process.env.CALL_LOG_TABLE,
    Dataverse_Url: process.env.DATAVERSE_URL
}

const Call_State = {
    Language : "Language",
    New_Service : "New_Service",
    Existing_Client : "Existing_Client"
}

const Call_Prompts = {
    Start_Prompt : "Start_Prompt.mp3",
    Language_Prompt : "Language-Prompt.mp3",
    Invalid_Key_Prompt : "Invalid-Key-Prompt.mp3",
    Holiday_Prompt : "Holiday-Prompt.mp3",
    Existing_Client_Warning_Prompt : "Existing-Client-Warning-Prompt.mp3",
    Case_Status_SMS_Prompt : "Case-Status-SMS-Prompt.mp3"
}

const Language_Container = {
    en : "call-prompts-en",
    es : "call-prompts-es",
    fil : "call-prompts-fil"
}

const Call_Queue_Ids = {
    NewService_CallQueue : {
        en:process.env.NEW_CLIENT_CALLQUEUE_EN,
        es:process.env.NEW_CLIENT_CALLQUEUE_ES,
        fil:process.env.NEW_CLIENT_CALLQUEUE_FIL
    }
}

const callFlows = {
    incomingCallLog : process.env.INCOMING_CALL_FLOW,
    terminatedCallLog : process.env.TERMINATED_CALL_FLOW,
    languageSelect : process.env.LANGUAGE_SELECT_FLOW,
    categorySelectLog : process.env.CATEGORY_SELECT_FLOW,
    smsLog : process.env.SMS_LOG_FLOW
}

const Resource_Group_Id = {
    NewService_SMS_ResGrp : process.env.NEW_CLIENT_SMS_RESGRP,
    Holiday_ResGrp : process.env.HOLIDAY_RESGRP
}

const CallSessions = {}

module.exports = { config, Call_State, Call_Prompts, Resource_Group_Id, Language_Container, Call_Queue_Ids, callFlows, CallSessions };