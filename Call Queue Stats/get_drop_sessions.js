const { config } = require('./config');
const { getGraphToken } = require('./get_token');
const { logPh } = require('./log_ph');

async function getDropSessions(callId, rowID) {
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
        //console.log('Fetched records:', JSON.stringify(sessions, null, 2));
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
        let line = null;

        sessions.some(record => {
            const displayName = record?.callee?.identity?.user?.displayName;

            if (displayName === "Teamscaller line 1") {
                line = 1;
                return true;
            } else if (displayName === "AA-Line2") {
                line = 2;
                return true;
            } else if (displayName === "Teamscaller-Line3") {
                line = 3;
                return true;
            }

            return false;
        });
        const updatePayload = {
            crdfc_phone_number: phone[0],
            crdfc_start_time: earliestStart.toISOString(),
            crdfc_endtime: latestEnd.toISOString(),
            crdfc_line: line
        };
        if (phone[0] != null) {
            logPh(config.Call_Drop, rowID, updatePayload);
        } else {
            console.log(`Phone is Empty for ${callId}`);
        }
    }
    catch (e) {

        console.log(JSON.stringify(res, null, 2));
        console.log(`Error in Session Res : ${e} id:${callId}`);
    }
}

//getDropSessions("15c8fd38-bd28-4238-aafd-0dc51327f840");

module.exports = { getDropSessions }