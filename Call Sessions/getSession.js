const { getGraphToken } = require('./getToken')
const { getCleanJson } = require('./cleanJSON');

async function getSessions(callId, startTime) {
	const accessToken = await getGraphToken();
	const url = `https://graph.microsoft.com/v1.0/communications/callRecords/${callId}/sessions/`;
	const response = await fetch(url, {
		method: 'GET',
		headers: {
			'Authorization': `Bearer ${accessToken}`,
			'Content-Type': 'application/json'
		}
	});

	const { value: sessions } = await response.json();
	//console.log(JSON.stringify(sessions, null, 2));
	const hasCustomBot = sessions.some(session => session.callee?.userAgent?.role === 'customBot');

	if (hasCustomBot) {
		await getCleanJson(sessions, callId, startTime);
	} else {
		console.log(`${callId} has No customBot present`);
	}
}


//getSessions("56e43c50-6749-43af-8637-e67059876f2a");

module.exports = { getSessions }