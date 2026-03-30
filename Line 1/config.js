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
    case_status_link : process.env.CASE_STATUS,
    booking_link : process.env.BOOKING_LINK,
    office_location_link : process.env.OFFICE_LOCATION_LINK
}



const Call_State = {
    Language : "Language",
    MainMenu : "MainMenu",
    New_Service : "New_Service",
    Business_Query : "Business_Query",
    Government_Official : "Government_Official",
    Existing_Client : "Existing_Client",
    Detention : "Detention",
    OfficeHours_Location : "OfficeHours_Location",
    General_Inquiry : "General_Inquiry",
    Case_Status : "Case_Status"
}

const Call_Prompts = {
    Start_Prompt : "Start_Prompt.mp3",
    Language_Prompt : "Language-Prompt.mp3",
    Main_Menu_Prompt : "Main-Menu-Prompt.mp3",
    Invalid_Key_Prompt : "Invalid-Key-Prompt.mp3",
    OfficeHours_Location_Prompt : "Office-Hours-or-Location-Prompt.mp3",
    General_Inquiry_Prompt : "General-Inquiry-Prompt.mp3",
    Existing_Client_Prompt :"Existing-Client-Prompt.mp3",
    Existing_Client_Agent_Prompt :"Existing-Client-Agent-Prompt.mp3",
    Detention_Prompt : "Detention-Prompt.mp3",
    Case_Status_Prompt : "Case-Status-Prompt.mp3",
    Case_Status_SMS_Prompt : "Case-Status-SMS-Prompt.mp3",
    Case_Status_Rep_Prompt : "Case-Status-Rep-Prompt.mp3",
    Silence_5sec : "Silence-5sec.mp3",
    New_Client_SMS_Prompt : "New-Client-SMS-Prompt.mp3",
    Holiday_Prompt : "Holiday-Prompt.mp3"
}

const Language_Container = {
    en : "call-prompts-en",
    es : "call-prompts-es",
    fil : "call-prompts-fil"
}

const Resource_Group_Id = {
    NewService_SMS_ResGrp_en : process.env.NEW_CLIENT_SMS_RESGRP_EN,
    NewService_SMS_ResGrp_es : process.env.NEW_CLIENT_SMS_RESGRP_ES,
    NewService_SMS_ResGrp_fil : process.env.NEW_CLIENT_SMS_RESGRP_FIL,
    Holiday_ResGrp : process.env.HOLIDAY_RESGRP
}


const callFlows = {
    incomingCallLog : process.env.INCOMING_CALL_FLOW,
    terminatedCallLog : process.env.TERMINATED_CALL_FLOW,
    languageSelect : process.env.LANGUAGE_SELECT_FLOW,
    categorySelectLog : process.env.CATEGORY_SELECT_FLOW,
    smsLog :process.env.SMS_FLOW,
    caseStatusPlanner : process.env.CASE_STATUS_PLANNER,
    syncValues : process.env.SYNC_VALUES_FLOW
}


const Call_Queue_Ids_Lang = {
    NewService_CallQueue : {
        en:process.env.NEW_CLIENT_CALLQUEUE_EN,
        es:process.env.NEW_CLIENT_CALLQUEUE_ES,
        fil:process.env.NEW_CLIENT_CALLQUEUE_FIL,
    },
    PaymentOrBalance_CallQueue : {
        en:process.env.PAYMENT_CALLQUEUE_EN,
        es:process.env.PAYMENT_CALLQUEUE_ES,
        fil:process.env.PAYMENT_CALLQUEUE_FIL,
    },
    BusinessQuery_CallQueue : {
        en:process.env.BUSINESS_QUERY_CALLQUEUE_EN,
        es:process.env.BUSINESS_QUERY_CALLQUEUE_ES,
        fil:process.env.BUSINESS_QUERY_CALLQUEUE_FIL,
    },
    GovernmentOfficial_CallQueue : {
        en:process.env.GOVERNMENT_OFFICIAL_CALLQUEUE_EN,
        es:process.env.GOVERNMENT_OFFICIAL_CALLQUEUE_ES,
        fil:process.env.GOVERNMENT_OFFICIAL_CALLQUEUE_FIL,
    },
    NewService_SMS_CallQueue :{
        en:process.env.NEW_CLIENT_SMS_CALLQUEUE_EN,
        es:process.env.NEW_CLIENT_SMS_CALLQUEUE_ES,
        fil:process.env.NEW_CLIENT_SMS_CALLQUEUE_FIL,
    },
}


const CallSessions = {};

let TalkToAgent = true;
let Detention = true;

module.exports = { config, Call_State, Call_Prompts, Language_Container, Resource_Group_Id, callFlows, CallSessions, Call_Queue_Ids_Lang, TalkToAgent, Detention };