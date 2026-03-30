//npm modules
const { BotFrameworkAdapter } = require('botbuilder');
const restify = require('restify');
const fetch = require('node-fetch');
var qs = require('qs');


//Functions import
const { getGraphToken } = require('./getToken');
const { callQueue } = require('./callQueue');
const { incomingCallLog } = require('./dataverse_log');
const { MyBot } = require('./teamsBot');


//constants Import
const { config, Call_Queue_Ids, CallSessions } = require('./config');


// Initialize variables
let accessToken = "";
const server = restify.createServer();
const basePath = config.Base_Path;

async function token(){
    accessToken = await getGraphToken();
}
setInterval( token, 45*60*1000) //Refresh every 45 min(in ms) to get new accessToken 
token();

server.use(restify.plugins.bodyParser({ maxBodySize: 0, mapParams: true }));

server.listen(config.port, () => { console.log(`\nBot is listening on port ${config.port}`) });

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
            const CallerNo = req.body.value[0].resourceData.source.identity.phone.id
            const ResGrpId = req.body.value[0].resourceData.targets[0].identity.applicationInstance.id;
            CallSessions[CommID] = {
                CallerNo : CallerNo,
                ResGrpId : ResGrpId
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
                if ((req.body.value[0].resourceData).hasOwnProperty('mediaState')) {
                    incomingCallLog(CommID, CallSessions[CommID].CallerNo);
                    callQueue(CommID, accessToken, Call_Queue_Ids.GovtOff_CallQueue);
                }
                break;
            case 'terminating':
                break;
            case 'terminated':
                console.log('\n\tTerminated\n');
                delete(CallSessions[CommID]);
                break;
            case 'transferAccepted':
                console.log('\n\ttransferAccepted\n');
                break;
            case 'transferring':
                break;
            default:
                console.log('default state',req.body.value[0]);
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


server.get('/api/messages', async(req, res) => {
       console.log('Dont try to SNEEK IN!!!')
    }
);







