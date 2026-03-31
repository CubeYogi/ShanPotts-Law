const { getDataverseToken } = require('./get_token');
const { config } = require('./config');
const { getSessions } = require('./get_sessions');

async function retrieveData(entitySet) {
  const dataverseToken = await getDataverseToken();

  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}?$filter=crdfc_phone_number eq null&$select=crdfc_conference_id`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${dataverseToken}`,
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Failed to fetch records: ${response.status} - ${errText}`);
      return [];
    }

    const json = await response.json();
    console.log('Fetched records:', json.value.length);
    for (var i = 0; i < json.value.length; i++) {
      //console.log(json.value[i].crdfc_conference_id, json.value[i].crdfc_agent_name);
      getSessions(json.value[i].crdfc_conference_id, json.value[i].crdfc_call_tracking_from_teamsid);
    }

  } catch (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
}

module.exports = { retrieveData }