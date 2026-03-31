const { config } = require('./config');
const { getGraphToken } = require('./getToken');
const { logTeamsCalls } = require('./logTeamsCalls')

async function getPSTN() {
  const accessToken = await getGraphToken();
  const now = new Date();
  const startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1, 8, 0, 0, 0)).toISOString();  //'2025-05-28T06:40:00.00Z'//
  const endDate   = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 8, 0, 0, 0)).toISOString();      //'2025-05-28T08:00:00.00Z'//

  console.log(`start time = ${startDate} and end time = ${endDate}`);
  const url = `https://graph.microsoft.com/v1.0/communications/callRecords/getPstnCalls(fromDateTime=${startDate},toDateTime=${endDate})`;
  console.log(url);
  const response = await fetch(url, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json' 
    },
  });
  const data = await response.json();
  //console.log(data);
  const value = data.value.map(call => {
    return {
      callerNumber: call.callerNumber, 
      duration: call.duration, 
      line: call.userPrincipalName=='Teamscallerline1@shanpottslaw.com'?config.line1:call.userPrincipalName=='TeamsCallerAgentLine2@shanpottslaw.com'?config.line2:call.userPrincipalName=='Teamscaller-Line3@shanpottslaw.com'?config.line3:null,
      startDateTime: call.startDateTime,
      endDateTime: call.endDateTime
    };
  })
  logTeamsCalls(config.Teams_Calls, value);
}

module.exports = { getPSTN }