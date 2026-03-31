const { config } = require('./config');
const { getDataverseToken } = require('./getToken');

async function logAttendee(entitySet, payload) {
  let phone = null;
  const attendees = [];
  let line_no = null;
  // Parse callee and attendees
  payload.forEach(item => { 
    if (item.startsWith('Callee:')) {
      phone = item.split(':')[1];
    } else if (item.startsWith('Attendee:[')) {
      const raw = item.slice('Attendee:['.length, -1); // remove prefix and trailing ]
      const [name, durationStr, startTime, line] = raw.split(',');
      line_no = line;
      attendees.push({ name, durationStr, startTime, line });
    }
  });

  if (!phone || attendees.length === 0) {
    console.error('Missing phone or attendee info. Nothing to send.');
    return;
  }

  const dataverseToken = await getDataverseToken();
  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}`;
  switch(line_no){
    case 'line 1':
      line_no = config.line1;
      break;
    case 'line 2':
      line_no = config.line2;
      break;
    case 'line 3':
      line_no = config.line3;
      break;

  }

  for (const attendee of attendees) {
    const dataPayLoad = {
      cr44f_caller: phone,
      cr44f_attendant: attendee.name,
      cr44f_duration: attendee.durationStr,
      cr44f_start_time: attendee.startTime,
      'cr44f_line_no@odata.bind': `/cr44f_ai_lineses(${line_no})`
    };

    console.log('Creating record:', JSON.stringify(dataPayLoad, null, 2));

    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${dataverseToken}`,
        'Content-Type': 'application/json; charset=utf-8',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        'Accept': 'application/json'
      },
      body: JSON.stringify(dataPayLoad)
    });

    if (!r.ok) {
      const err = await r.text();
      console.error(`Dataverse error ${r.status}: ${err}`);
    } else {
      console.log('Created successfully:', r.headers.get('OData-EntityId'));
    }
  }
}


module.exports = { logAttendee }