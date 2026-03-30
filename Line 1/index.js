//npm modules
const { BotFrameworkAdapter } = require('botbuilder');
const restify = require('restify');
const fetch = require('node-fetch');
var qs = require('qs');


//Functions import
const { runToneLogic } = require('./runToneLogic');
const { playPrompt } = require('./playPrompt');
const { incomingCallLog, terminatedCallLog } = require('./dataverseLog');
const { resourceGroupId } = require('./resourceGroupId');
const { MyBot } = require('./teamsBot');

//constants Import
const { config, Call_Prompts, Language_Container, CallSessions, Resource_Group_Id } = require('./config');
const stateManager = require('./stateManager');
const { syncValues } = require('./syncValues');

// Initialize variables
let accessToken = "";
const server = restify.createServer();
const basePath = config.Base_Path;



async function getToken() {
    const tokenEndpoint = 'https://login.microsoftonline.com/' + config.Tenant_Id + '/oauth2/v2.0/token';

    const tokenPayload = {
        grant_type: 'client_credentials',
        client_id: config.Bot_Id,
        client_secret: config.Secret_Bot_Password,
        scope: 'https://graph.microsoft.com/.default'
    }
    const tokenRequest = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: qs.stringify(tokenPayload),
    });

    const response = await tokenRequest.json();
    accessToken = await response.access_token;
    return accessToken;
}

getToken();
setInterval( getToken, 45*60*1000 ); //Refresh every 45 min(in ms) to get new accessToken 


server.use(restify.plugins.bodyParser({ maxBodySize: 0, mapParams: true }));

server.listen(config.port, () => { 
    console.log(`\nBot is listening on port ${config.port}`);
    syncValues() 
});

const adapter = new BotFrameworkAdapter({ appId: config.Bot_Id, appPassword: config.Secret_Bot_Password });

// Catch-all for errors.
adapter.onTurnError = async (context, error) => {
    console.error(`\n [onTurnError]: ${ error }`);
    await context.sendActivity(`Oops... Something went wrong!`);
};

// Create the main dialog.
const myBot = new MyBot();

// Listen for incoming requests.
server.post('/api/messages', async(req, res) => {
    adapter.processActivity(req, res, async (context) => {
        await myBot.run(context);
    });
});

// Listen for incoming calls.
server.post('/api/calls', 
    async(req, res) => {
        let CommID = req.body.value[0].resourceData.id;
        try{
            const CallerNo = req.body.value[0].resourceData.source.identity?.phone?.id
            const ResGrpId = req.body.value[0].resourceData.targets[0].identity?.applicationInstance?.id;
            CallSessions[CommID] = {
                CallerNo : CallerNo,
                ResGrpId : ResGrpId,
                is_transferred : false,
            };
        }catch(e){ console.log("Error : ",e) }
        
        res.send(202);
        res.end();
        answerCall(CommID);
    }
);

// Listen for incoming calls notifications.
server.post('/api/calls/hub', async(req, res) => {
    res.send(202);
    res.end();
    let CommID = req.body.value[0].resourceUrl.split("/")[3];

    if ((req.body.value[0].resourceData).hasOwnProperty('state')) {
        switch(req.body.value[0].resourceData.state) {
            case 'establishing':
                break;
            case 'established':
                //await resourceGroupId(CommID, accessToken, CallSessions[CommID].CallerNo, CallSessions[CommID].ResGrpId)
                if ((req.body.value[0].resourceData).hasOwnProperty('mediaState') && await resourceGroupId(CommID, accessToken, CallSessions[CommID].CallerNo, CallSessions[CommID].ResGrpId)) {
                    incomingCallLog(CommID, CallSessions[CommID].CallerNo);
                    console.log('Detention', stateManager.getDetention());
                    if(stateManager.getDetention()){
                        await playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Detention_Prompt);
                    }
                    await playPrompt(CommID, accessToken, Language_Container.en, Call_Prompts.Start_Prompt);
                    subscribeToTone(CommID);
                }
                if ((req.body.value[0].resourceData).hasOwnProperty('toneInfo')) {
                    let dialedTone = (req.body.value[0].resourceData.toneInfo.tone).substr(-1);  
                    console.log("\nPressed Tone - ",dialedTone, "\n");           
                    runToneLogic(CommID, accessToken, dialedTone);
                }
                break;
            case 'terminating':
                break;
            case 'terminated':
                if((CallSessions[CommID].ResGrpId!=Resource_Group_Id.NewService_SMS_ResGrp_en) &&
                    (CallSessions[CommID].ResGrpId!=Resource_Group_Id.NewService_SMS_ResGrp_es) && 
                    (CallSessions[CommID].ResGrpId!=Resource_Group_Id.NewService_SMS_ResGrp_fil)
                ){
                    await terminatedCallLog(CommID, CallSessions[CommID].CallerNo, CallSessions[CommID].is_transferred)
                }
                console.log('\n\tTerminated\n');
                delete(CallSessions[CommID]);
                break;
            case 'transferAccepted':
                console.log('\n\ttransferAccepted\n');
                CallSessions[CommID].is_transferred = true
                break;
            case 'transferring':
                break;
            default:
                console.log('default state');
        }
    }
});

async function answerCall(CommID) {
    const answergraphURL = basePath + CommID + '/answer';

    const answerPayload = {
        callbackUri: config.domain + "/api/calls/hub",
        acceptedModalities: [ "audio" ],
        mediaConfig: {
            "@odata.type": "#microsoft.graph.serviceHostedMediaConfig"
        }
    };
    try {
        const answerResponse = await fetch(answergraphURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "Bearer " + accessToken,
            },
            body: JSON.stringify(answerPayload),
        });
    } catch (error) {
        console.error("Error answering call:", error);
    }
}


async function subscribeToTone(CommID) {
    const subscribeToTonegraphURL = basePath + CommID + '/subscribeToTone';
    const subscribePayload = { "clientContext": "subscribing-to-tone-client-context" }
    await fetch(subscribeToTonegraphURL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': "Bearer " + accessToken,
        },
        body: JSON.stringify(subscribePayload),
    });
}


server.get('/api/messages', async(req, res) => {
    console.log('Dont try to SNEEK IN!!!')
});


server.post('/api/talk_to_agent', async(req, res)=>{
    try{ 
        console.log("> `Talk to Agent is given as ", req.body?.talk_to_agent);
        const talk = req.body?.talk_to_agent;
        stateManager.setTalkToAgent(talk);

        console.log("Talk to Agent is set to ", stateManager.getTalkToAgent());
        res.send(200);
    }catch(e){ 
        console.log("🛑",e);
        res.send(500, { error: e.message });
    }
});


server.get('/api/talk_to_agent', async(req, res) => {
    console.log("TalkToAgent is given as ", stateManager.getTalkToAgent())
    res.send(200, stateManager.getTalkToAgent());
});

server.post('/api/detention', async(req, res)=>{
    try{ 
        console.log("> `Detention is given as ", req.body?.detention);
        const detent = req.body?.detention;
        stateManager.setDetention(detent);
        
        console.log("Detention set to ", stateManager.getDetention())
        res.send(200);
    }catch(e){ 
        console.log("🛑",e);
        res.send(500, { error: e.message });
    }
    
});

server.get('/api/detention', async(req, res) => {
    console.log("Detention is given as ", stateManager.getDetention())
    res.send(200, stateManager.getDetention());
});


