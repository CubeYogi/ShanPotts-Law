
//Forward Call using Phone Number
async function callQueue(CommID, accessToken, CallQueueId) {
    const transferRequest = {
        transferTarget: {
            "@odata.type": "#microsoft.graph.invitationParticipantInfo",
            identity: {
                phone: {
                    // The target phone number
                    id: CallQueueId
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
            console.log("Call successfully transferred");
        } else {
            const errorData = await response.json();
            console.error(`Error transferring call to ${CallQueueId}:`, errorData);
        }
    } catch (error) {
        console.error("Exception during call transfer:", error);
    }
}


module.exports = { callQueue }