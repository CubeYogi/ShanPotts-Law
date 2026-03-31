const { config } = require('./config');
const { getDataverseToken } = require('./get_token');

async function logPh(entitySet, rowId, updateData) {
  const dataverseToken = await getDataverseToken(); // Your function to get access token

  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}(${rowId})`;

  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${dataverseToken}`,
      'Content-Type': 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
      'Accept': 'application/json'
    },
    body: JSON.stringify(updateData)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Failed to update record ${rowId}: ${response.status} - ${errorText}`);
  } else {
    console.log(`Record ${rowId} updated successfully with ${updateData.crdfc_phone_number}`);
  }
}

module.exports = { logPh }