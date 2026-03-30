const { callFlows, CallSessions } = require('./config');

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

async function terminatedCallLog( CommID, phone_number, is_transferred) {
    const flowUrl = callFlows.terminatedCallLog; // your Flow HTTP URL
    const now = new Date().toISOString();
    console.log("Terminating at ", phone_number)
    const payload = {
        is_transferred :is_transferred,
        phone_number: phone_number,
        call_id:CommID,
        call_terminate_time: now,
        total_duration:  Math.round(Math.abs(new Date(now) - new Date(incomingCallTime[CommID]))/1000)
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
            console.log("Termination Logged");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}

async function languageSelectLog( CommID, language_id) {
    const flowUrl = callFlows.languageSelect; // your Flow HTTP URL
    const payload = {
        call_id:CommID,
        language_id:language_id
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
            console.log("language Selection Logged");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}


async function categorySelectLog( CommID, phrase) {
    const flowUrl = callFlows.categorySelectLog; // your Flow HTTP URL
    let category_id = "0";
    console.log("category Selected : ",phrase)

    switch(phrase){
        case "New Client":
            category_id = "1";
            console.log("New Client category")
            break;
        case "Existing Client":
            category_id = "2";
            console.log("Existing Client category")
            break;
        case "Govt Official":
            category_id = "3";
            console.log("Govt Official category")
            break;
        case "Business Enquiry":
            category_id = "4";
            console.log("Business Enquiry category")
            break;
        case "Detention":
            category_id = "5";
            break;
        case "Accounting":
            category_id = "6";
            break;
        case "Office hours location":
            category_id = "7";
            break;
    }
    const payload = {
        call_id:CommID,
        category_id:category_id,
        phone_number:CallSessions[CommID].CallerNo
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
            console.log("Category Selection Logged");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}


async function smsLog( CommID, phrase, CallerNo) {
    const flowUrl = callFlows.smsLog; // your Flow HTTP URL
    const payload = {
        call_id:CommID,
        type:phrase,
        phone_number:CallSessions[CommID].CallerNo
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
            console.log("SMS Sent Logged");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}



async function caseStatusPlanner( CommID ) {
    const flowUrl = callFlows.caseStatusPlanner; // your Flow HTTP URL
    const payload = {
        call_id:CommID,
        phone_number:CallSessions[CommID].CallerNo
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
            console.log("Case Status Planner");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}



module.exports = { incomingCallLog, terminatedCallLog, languageSelectLog, categorySelectLog, smsLog, caseStatusPlanner}