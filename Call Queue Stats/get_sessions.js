const { config } = require('./config');
const { getGraphToken } = require('./get_token');
const { logPh } = require('./log_ph');

async function getSessions(callId, rowID) {
    const accessToken = await getGraphToken();
    const url = `https://graph.microsoft.com/v1.0/communications/callRecords/${callId}/sessions/`;
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        }
    });
    const res = await response.json();
    try {
        const { value: sessions } = res;
        const { earliestStart, latestEnd } = sessions.reduce((acc, record) => {
            const start = new Date(record.startDateTime);
            const end = new Date(record.endDateTime);

            if (!acc.earliestStart || start < acc.earliestStart) {
                acc.earliestStart = start;
            }

            if (!acc.latestEnd || end > acc.latestEnd) {
                acc.latestEnd = end;
            }

            return acc;
        }, { earliestStart: null, latestEnd: null });

        //console.log(`start:${earliestStart}, end:${latestEnd}`);
        const phone = sessions.filter(
            record => record?.caller?.associatedIdentity?.["@odata.type"] === "#microsoft.graph.communicationsPhoneIdentity"
        ).map(record => record.caller.identity?.phone?.id);
        const updatePayload = {
            crdfc_phone_number: phone[0],
            crdfc_start: earliestStart.toISOString(),
            crdfc_end: latestEnd.toISOString(),
            crdfc_duration: Math.floor((latestEnd - earliestStart) / 1000)
        };
        if (phone[0] != null) {
            logPh(config.Call_Track, rowID, updatePayload);
        } else {
            console.log(`Phone is Empty for ${callId}`);
        }
    }
    catch (e) {
        console.log(JSON.stringify(res, null, 2));
        console.log(`Error in Session Res : ${e} id:${callId}`);
    }
}

//getSessions("43d1ee69-16bf-4264-bbe9-95700a69ed84");

module.exports = { getSessions }