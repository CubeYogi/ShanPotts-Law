const { callFlows } = require("./config");

async function syncValues() {
    const flowUrl = callFlows.syncValues; // your Flow HTTP URL

    try {
        const response = await fetch(flowUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("Power Automate error:", error);
        } else {
            console.log("Keywords Request Success");
        }
    } catch (error) {
        console.error("Error calling Power Automate:", error);
    }
}

module.exports = { syncValues }