const { Language_Container, CallSessions } = require('./config')
//Forward Call using Phone Number
async function callQueue(CommID, accessToken, CallQueueId, Language) {
    let CallQueueNo = null;
    switch(Language){
        case Language_Container.en:
            CallQueueNo = CallQueueId.en
            break;
        case Language_Container.es:
            CallQueueNo = CallQueueId.es
            break;
        case Language_Container.fil:
            CallQueueNo = CallQueueId.es
            break;
        default:
            CallQueueNo = CallQueueId.en
    }
    console.log('Call Queue No',CallQueueNo);
    const transferRequest = {
        transferTarget: {
            "@odata.type": "#microsoft.graph.invitationParticipantInfo",
            identity: {
                phone: {
                    // The target phone number
                    id: CallQueueNo
                }
            }
        }
    };

    const url = `https://graph.microsoft.com/v1.0/communications/calls/${CommID}/transfer`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transferRequest)
        });

        if (response.ok) {
            console.log("Call successfully transferred to ",CallQueueNo);
        } else {
            const errorData = await response.json();
            console.error(`Error transferring call to ${CallQueueNo}:`, errorData);
        }
    } catch (error) {
        console.error("Exception during call transfer:", error);
    }
}


module.exports = { callQueue }