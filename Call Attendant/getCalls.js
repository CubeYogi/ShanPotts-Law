const { getGraphToken } = require('./getToken')
const { logAttendee } = require('./logAttendee');
const { config } = require('./config');

async function getCall() {
  const accessToken = await getGraphToken();
  const startDate = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();//'2025-06-18T13:40:00.00Z'//
  const endDate   = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();//'2025-06-18T13:45:00.00Z'//
  console.log(`start time = ${startDate} and end time = ${endDate}`);
  const url = `https://graph.microsoft.com/v1.0/communications/callRecords?$filter=startDateTime ge ${startDate} and startDateTime lt ${endDate}`;

  const request = await fetch(url, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json' 
    },
  });

  const response = await request.json();
  const ids = response.value.filter(record =>
    record.type === "groupCall" &&
    Array.isArray(record.modalities) &&
    record.modalities.length === 1 &&
    record.modalities[0] === "audio"
    )
    .map(record => record.id);
  console.log("Length:",ids.length, "Ids:",ids);
  for (let i = 0; i < ids.length; i++) {
      id = ids[i];
      getParticipants(accessToken, id)
  }
}


async function getParticipants(accessToken, callId) {
  const url = `https://graph.microsoft.com/v1.0/communications/callRecords/${callId}/sessions`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type':  'application/json'
    }
  });

  const { value: sessions } = await response.json();

  // Determine the caller line based on presence
  let line = null;
  if (sessions.some(s => s.callee?.identity?.user?.displayName === 'Teamscaller line 1')) {
    line = 'line 1';
  } else if (sessions.some(s => s.callee?.identity?.user?.displayName === 'Teams Caller Agent-Line2')) {
    line = 'line 2';
  } else if (sessions.some(s => s.callee?.identity?.user?.displayName === 'Teamscaller-Line3')) {
    line = 'line 3';
  }

  // Skip if no relevant caller line
  if (!line) return [];

  const results = new Set();
  let topAttendee = null;

  sessions.forEach(session => {
    const start = new Date(session.startDateTime);
    const end = new Date(session.endDateTime);
    const duration = Math.round((end - start) / 1000);
    if (duration < 10) return;

    const participants = [session.caller, session.callee];

    participants.forEach(participant => {
      const identity = participant?.identity;
      const phone = identity?.phone?.id;
      const name = identity?.user?.displayName;

      // Skip anonymous callees
      if (phone && phone !== 'anonymous') {
        results.add(`Callee:${phone}`);
      }

      if (
        name &&
        !name.includes("ResGrp") &&
        !name.includes("AA-") &&
        !name.includes("Teams")&&
        !name.includes("Callqueue")&&
        !name.includes("Line")&&
        !name.includes("CQ-")
      ) {
        if (
          !topAttendee ||
          new Date(session.startDateTime) > new Date(topAttendee.start) ||
          (
            session.startDateTime === topAttendee.start &&
            duration > topAttendee.duration
          )
        ) {
          topAttendee = {
            name,
            duration,
            start: session.startDateTime,
            line
          };
        }
      }
    });
  });

  if (topAttendee) {
    results.add(`Attendee:[${topAttendee.name},${topAttendee.duration},${topAttendee.start},${topAttendee.line}]`);
  }
  if(results.size>1){
    console.log(results);
    logAttendee(config.Call_Attendee, results)
  }else{
    console.log('None Found' ,results);
  }
  
}



module.exports = { getCall }