const { config } = require('./config');

basePath = config.Base_Path

async function hangUp(CommID, accessToken) {
    const hangUpgraphURL = basePath + CommID;
    // HANG UP
    console.log('HANGING UP!!!')
    await fetch(hangUpgraphURL, {
        method: 'DELETE',
        headers: {
            'Authorization': "Bearer " + accessToken,
        },
    });
    await delay(15000);
}

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { hangUp };