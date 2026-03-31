const { getDataverseToken } = require('./get_token');
const { config } = require('./config');
const { getDropSessions } = require('./get_drop_sessions');

async function retrieveDrop(entitySet) {
  const dataverseToken = await getDataverseToken();

  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}?$filter=crdfc_phone_number eq null&$select=crdfc_conferenceid`;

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
    console.log('Fetched records:', JSON.stringify(json.value.length, null, 2));//JSON.stringify(json.value, null, 2)
    for (var i = 0; i < json.value.length; i++) {
      //console.log(json.value[i].crdfc_conferenceid, json.value[i].crdfc_agent_name);
      getDropSessions(json.value[i].crdfc_conferenceid, json.value[i].crdfc_aacalldropid);
    }

  } catch (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
}

module.exports = { retrieveDrop }