const { config } = require('./config');

async function getExistingClient(dataverseToken, entitySet, value) {
  const encodedValue = encodeURIComponent(`'${value}'`);
  console.log(" 📞 Value ", value);

  const url = `${config.Dataverse_Url}/api/data/v9.2/${entitySet}` +
    `?$filter=cr44f_phone_number eq ${encodedValue} and statuscode eq 1`+
    `&$top=1`;  // Only count, not the actual data
  const r = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${dataverseToken}`,
      'Accept': 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0'
    }
  });

  if (!r.ok) {
    const err = await r.text();
    throw new Error(`Dataverse query error ${r.status}: ${err}`);
    return 0; 
  }

  const result = await r.json();
  const recordCount = result.value.length;
  console.log("Result Length:", recordCount);
  return recordCount;
}
  

module.exports = { getExistingClient }