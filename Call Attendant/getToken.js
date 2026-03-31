const fetch = require('node-fetch');
var qs = require('qs');


const { config } = require('./config')

async function getGraphToken() {

    const tokenEndpoint = 'https://login.microsoftonline.com/' + config.Tenant_Id + '/oauth2/v2.0/token';
    const tokenPayload = {
        grant_type: 'client_credentials',
        client_id: config.Bot_Id,
        client_secret: config.Secret_Bot_Password,
        scope: 'https://graph.microsoft.com/.default'
    }
    const tokenRequest = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: qs.stringify(tokenPayload),
    });

    const response = await tokenRequest.json();
    const accessToken = await response.access_token;
    return accessToken
}


async function getDataverseToken() {

    const tokenEndpoint = 'https://login.microsoftonline.com/' + config.Tenant_Id + '/oauth2/v2.0/token';
    const tokenPayload = {
        grant_type: 'client_credentials',
        client_id: config.Bot_Id,
        client_secret: config.Secret_Bot_Password,
        scope: `${config.Dataverse_Url}/.default`
    }
    const tokenRequest = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: qs.stringify(tokenPayload),
    });

    const response = await tokenRequest.json();
    const accessToken = await response.access_token;
    return accessToken
}

module.exports = { getDataverseToken, getGraphToken };