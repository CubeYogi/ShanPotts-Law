const { callFlows } = require('./config');

incomingCallTime = {}

async function incomingCallLog( CommID, phone_number) {
    const flowUrl = callFlows.incomingCallLog; // your Flow HTTP URL
    console.log("Incoming at ", phone_number)
    const now = new Date().toISOString();
    incomingCallTime[CommID] = now

    const payload = {
        phone_number: phone_number,
        call_id:CommID,
        incoming_time: now
    };

    try {
        const response = await fetch(flowUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("Power Automate error:", error);
        } else {
            console.log("Incoming Logged");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}




module.exports = { incomingCallLog }