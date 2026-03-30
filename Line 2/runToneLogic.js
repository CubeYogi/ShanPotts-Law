//Constants Imports
const { Call_State, Call_Prompts, Call_Queue_Ids, Language_Container, CallSessions, Resource_Group_Id } = require('./config')

//Functions Imports
const { playPrompt } = require('./playPrompt');
const { stopPrompt } = require('./stopPrompt');
const { callQueue } = require('./callQueue');
const { languageSelectLog, categorySelectLog } = require('./dataverse_log');
const { sms } = require('./sms');
const { hangUp } = require('./hangUp');


//Track Caller State
let callState = {};

async function runToneLogic(CommID, accessToken, dialedTone) {

    //Initiate callState for new Caller
    if (!callState[CommID] || callState[CommID].language == '') {
        callState[CommID] = {
            stage: Call_State.Language,
            language: ''
        }
    }
    try { await stopPrompt(CommID, accessToken) } catch (e) { console.log("Error : ", e) }


    stage = callState[CommID].stage;
    language = callState[CommID].language;

    switch (stage) {
        case Call_State.Language:
            selectLanguage(CommID, accessToken, dialedTone);
            break;
        case Call_State.Existing_Client:
            existingClient(CommID, accessToken, dialedTone);
            break;
        default:
            callState[CommID].stage = Call_State.Language;
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Language_Prompt)
    }
    console.log("Current State : ", callState[CommID].stage);
}




//Select Language
async function selectLanguage(CommID, accessToken, dialedTone) {

    switch (dialedTone) {
        case "1":
            callState[CommID].language = Language_Container.es;
            break;
        case "0":
            callState[CommID].language = Language_Container.en;
            break;
        case "r":
            playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Language_Prompt);
            return;
        default:
            playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Invalid_Key_Prompt);
            return;
    }
    callState[CommID].stage = Call_State.New_Service;
    languageSelectLog(CommID, dialedTone);
    try {
        if (Resource_Group_Id.Holiday_ResGrp == CallSessions[CommID].ResGrpId) {
            await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Holiday_Prompt);
            await delay(6000);
        }
        if (CallSessions[CommID].ExistingCalls > 0) {
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Warning_Prompt);
            callState[CommID].stage = Call_State.Existing_Client;
            categorySelectLog(CommID, "Existing Client");
        }
        else {
            newClient(CommID, accessToken);
            categorySelectLog(CommID, "New Client");
        }
    } catch (e) { console.log("Error:", e) }
}

function newClient(CommID, accessToken) {
    callState[CommID].stage = Call_State.New_Service;
    callQueue(CommID, accessToken, Call_Queue_Ids.NewService_CallQueue, callState[CommID].language);
}

async function existingClient(CommID, accessToken, dialedTone) {
    switch (dialedTone) {
        case "1":
            await sms(CommID, CallSessions[CommID].CallerNo, "Case Status");
            await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Case_Status_SMS_Prompt);
            await delay(8000);
            hangUp(CommID, accessToken)
            break;
        case "r":
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Warning_Prompt);
            return;
        default:
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
            return;
    }
}

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { runToneLogic };