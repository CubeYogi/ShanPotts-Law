const { getGraphToken } = require('./getToken')
const { getSessions } = require('./getSession');

async function getCall() {
  const accessToken = await getGraphToken();
  const startDate = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();//'2025-12-16T08:00:00.00Z'//
  const endDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();//'2025-12-17T08:00:00.00Z'//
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
    Array.isArray(record.modalities) &&
    record.modalities.length === 1 &&
    record.modalities[0] === "audio"
  ).map(record => ({
    id: record.id,
    startDateTime: record.startDateTime
  }));

  console.log("Length:", ids.length, "Ids:", ids);
  for (let i = 0; i < ids.length; i++) {
    //console.log(`id:${ids[i].id}, start:${ids[i].startDateTime}`);
    await getSessions(ids[i].id,ids[i].startDateTime);
  }
}
module.exports = { getCall }