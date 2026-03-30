const { Resource_Group_Id, Language_Container, Call_Prompts, CallSessions} = require('./config');
const { hangUp } = require('./hangUp');
const { playPrompt } = require('./playPrompt');
const { sms } = require('./sms');


async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function resourceGroupId(CommID, accessToken, CallerNo, ResGrp){
    console.log("ResGrp = ", ResGrp);
    switch(ResGrp){
        case Resource_Group_Id.NewService_SMS_ResGrp_en:
            await playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.New_Client_SMS_Prompt);
            await sms(CommID, CallerNo, "New Client");
            await delay(10000);
            await hangUp(CommID, accessToken);
            break;
        case Resource_Group_Id.NewService_SMS_ResGrp_es:
            await playPrompt(CommID, accessToken, Language_Container.es, Call_Prompts.New_Client_SMS_Prompt);
            await sms(CommID, CallerNo, "New Client");
            await delay(10000);
            await hangUp(CommID, accessToken);
            break;
        case Resource_Group_Id.NewService_SMS_ResGrp_fil:
            await playPrompt(CommID, accessToken, Language_Container.fil, Call_Prompts.New_Client_SMS_Prompt);
            await sms(CommID, CallerNo, "New Client");
            await delay(10000);
            await hangUp(CommID, accessToken);
            break;
        default:
            return true;
    }
    return false;
}

module.exports = { resourceGroupId }