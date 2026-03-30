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

}

module.exports = { hangUp };