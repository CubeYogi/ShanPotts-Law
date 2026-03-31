const { getDataverseToken } = require('./getToken');
const { config } = require('./config');

async function logTeamsCalls(entitySet, payload) {

  const dataverseToken = await getDataverseToken();
  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}`;

  for (const call of payload) {
    if(call.line==null) continue;
    const dataPayLoad = {
      cr44f_caller_number: call.callerNumber, 
      cr44f_duration: call.duration, 
      cr44f_start_time: call.startDateTime,
      cr44f_end_time: call.endDateTime,
      'cr44f_line_no@odata.bind': `/cr44f_ai_lineses(${call.line})`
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


module.exports = { logTeamsCalls }