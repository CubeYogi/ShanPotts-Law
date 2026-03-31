const { config } = require('./config');
const { getDataverseToken } = require('./getToken');

async function logSessions(entitySet, payload, callId, phone, startTime) {

  const dataverseToken = await getDataverseToken();
  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}`;

  for (const session of payload) {
    var callee = null;
    var role = null;
    if (session.callerAssociatedIdentity.type == "userIdentity") {
      callee = session.callerAssociatedIdentity.value;
      role = "Representative";
    }
    else if (session.calleeAssociatedIdentity.type == "userIdentity" && session.calleeUserAgentRole==null) {
      callee = session.calleeAssociatedIdentity.value;
      role = "Representative";
    }
    else if (session.calleeAssociatedIdentity.value == null) {
      callee = session.calleeUserAgentRole;
      role = session.calleeUserAgentRole;
    } else {
      callee = session.calleeAssociatedIdentity.value;
      role = session.calleeUserAgentRole;
    }

    const dataPayLoad = {
      crdfc_call_id: callId,
      crdfc_session_id: session.id,
      crdfc_ph_no: session.callerAssociatedIdentity.type == "communicationsPhoneIdentity" ? session.callerAssociatedIdentity.value : phone,
      crdfc_callee: callee,
      crdfc_role: role,
      crdfc_start_time: session.start,
      crdfc_end_time: session.end,
      crdfc_duration: Math.round((new Date(session.end) - new Date(session.start)) / 1000),
      crdfc_call_beginning: startTime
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


module.exports = { logSessions }