//Constants Imports
const { Call_State, Call_Prompts, Language_Container, CallSessions, Resource_Group_Id, Call_Queue_Ids_Lang } = require('./config')

//Functions Imports
const { playPrompt } = require('./playPrompt');
const { stopPrompt } = require('./stopPrompt');
const { callQueue } = require('./callQueue');
const { hangUp } = require('./hangUp');
const { languageSelectLog, categorySelectLog, caseStatusPlanner } = require('./dataverseLog');
const { sms } = require('./sms');
const stateManager = require('./stateManager');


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
        case Call_State.MainMenu:
            mainMenu(CommID, accessToken, dialedTone);
            break;
        case Call_State.Existing_Client:
            existingClient(CommID, accessToken, dialedTone);
            break;
        case Call_State.General_Inquiry:
            generalInquiry(CommID, accessToken, dialedTone);
            break;
        case Call_State.Case_Status:
            caseStatus(CommID, accessToken);
            break;
        default:
            callState[CommID].stage = Call_State.MainMenu;
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt)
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
        case "9":
            console.log('Detention', stateManager.getDetention());
            if (stateManager.getDetention()) {
                callState[CommID].language = Language_Container.en;
                languageSelectLog(CommID, "0");
                categorySelectLog(CommID, "Detention");
                newClient(CommID, accessToken);
            }
            else {
                playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Invalid_Key_Prompt)
            }
            return;
        case "r":
            playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Language_Prompt);
            return;
        default:
            playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Invalid_Key_Prompt);
            return;
    }
    callState[CommID].stage = Call_State.MainMenu;
    languageSelectLog(CommID, dialedTone);
    if (Resource_Group_Id.Holiday_ResGrp == CallSessions[CommID].ResGrpId) {
        await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Holiday_Prompt);
    }
    playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt);
}




//Main Menu Stage Function
function mainMenu(CommID, accessToken, dialedTone) {

    switch (dialedTone) {
        case "1":
            callState[CommID].stage = Call_State.Existing_Client;
            if (stateManager.getTalkToAgent()) {
                playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Agent_Prompt);
            } else {
                playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Prompt);
            }
            break;
        case "2":
            categorySelectLog(CommID, "New Client")
            newClient(CommID, accessToken);
            break;
        case "3":
            categorySelectLog(CommID, "Govt Official")
            callState[CommID].stage = Call_State.Government_Official;
            callQueue(CommID, accessToken, Call_Queue_Ids_Lang.GovernmentOfficial_CallQueue, callState[CommID].language);
            break;
        case "4":
            callState[CommID].stage = Call_State.General_Inquiry;
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.General_Inquiry_Prompt)
            break;
        case "r":
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt);
            break;
        default:
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
    }
}



function newClient(CommID, accessToken) {
    callState[CommID].stage = Call_State.New_Service;
    callQueue(CommID, accessToken, Call_Queue_Ids_Lang.NewService_CallQueue, callState[CommID].language);
}



// General Inquiry
async function generalInquiry(CommID, accessToken, dialedTone) {
    switch (dialedTone) {
        case "1":
            categorySelectLog(CommID, "Office hours location");
            await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.OfficeHours_Location_Prompt);
            await sms(CommID, CallSessions[CommID].CallerNo, "Office Location");
            await delay(20000);
            hangUp(CommID, accessToken);
            break;
        case "2":
            categorySelectLog(CommID, "Business Enquiry");
            callQueue(CommID, accessToken, Call_Queue_Ids_Lang.BusinessQuery_CallQueue, callState[CommID].language);
            break;
        case "0":
            callState[CommID].stage = Call_State.MainMenu;
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt);
            break;
        case "r":
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.General_Inquiry_Prompt);
            break;
        default:
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
    }
}

// Existing Client Prompt
function existingClient(CommID, accessToken, dialedTone) {
    switch (dialedTone) {
        case "1":
            categorySelectLog(CommID, "Detention");
            newClient(CommID, accessToken);
            break;
        case "2":
            categorySelectLog(CommID, "Existing Client")
            newClient(CommID, accessToken);
            break;
        case "3":
            categorySelectLog(CommID, "Accounting");
            callQueue(CommID, accessToken, Call_Queue_Ids_Lang.PaymentOrBalance_CallQueue, callState[CommID].language);
            break;
        case "4":
            categorySelectLog(CommID, "Existing Client")
            callState[CommID].stage = Call_State.Case_Status;
            caseStatus(CommID, accessToken);
            //playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Case_Status_Prompt);
            break;
        case "5":
            if (stateManager.getTalkToAgent()) {
                categorySelectLog(CommID, "Existing Client");
                callQueue(CommID, accessToken, Call_Queue_Ids_Lang.PaymentOrBalance_CallQueue, callState[CommID].language);
            } else {
                playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
            }
            break;
        case "0":
            callState[CommID].stage = Call_State.MainMenu;
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt);
            break;
        case "r":
            if (stateManager.getTalkToAgent()) {
                playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Agent_Prompt);
            } else {
                playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Existing_Client_Prompt);
            }
            break;
        default:
            playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
    }
}


async function caseStatus(CommID, accessToken) {
    // switch(dialedTone){
    //     case "1":
    await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Case_Status_SMS_Prompt);
    await sms(CommID, CallSessions[CommID].CallerNo, "Case Status")
    await delay(10000);
    await hangUp(CommID, accessToken);
    //        break;
    //     case "2":
    //         await playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Case_Status_Rep_Prompt);
    //         caseStatusPlanner(CommID);
    //         await delay(10000);
    //         await hangUp(CommID, accessToken);
    //         break; 
    //     case "0":
    //         callState[CommID].stage = Call_State.MainMenu;
    //         playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Main_Menu_Prompt);
    //         break;
    //     case "r":
    //         playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Case_Status_Prompt);
    //         break;
    //     default:
    //         playPrompt(CommID, accessToken, callState[CommID].language, Call_Prompts.Invalid_Key_Prompt);
    // }
}

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { runToneLogic };