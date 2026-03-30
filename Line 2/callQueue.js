const { Language_Container } = require('./config')
//Forward Call using Phone Number
async function callQueue(CommID, accessToken, CallQueueId, language) {
    console.log("Language ", language);
    let CallQueueNo = null;
    switch(language){
        case Language_Container.en:
            CallQueueNo = CallQueueId.en;
            break;
        case Language_Container.es:
            CallQueueNo = CallQueueId.es;
            break;
        case Language_Container.fil:
            CallQueueNo = CallQueueId.fil;
            break;
        default:
            CallQueueNo = CallQueueId.en;
    }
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
            console.log(`Call successfully transferred to ${CallQueueNo}`);
        } else {
            const errorData = await response.json();
            console.error(`Error transferring call to ${CallQueueNo}:`, errorData);
        }
    } catch (error) {
        console.error("Exception during call transfer:", error);
    }
}


module.exports = { callQueue }