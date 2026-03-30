const { config } = require('./config');

const basePath = config.Base_Path;


//Broken
async function stopPrompt(CommID, accessToken) {
    const stopPromptUrl = `${basePath}${CommID}/cancelMediaProcessing`;

    let response = await fetch(stopPromptUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({"clientContext": `playprompt-${CommID}`})
    });

    const responseData = await response.json();
    console.log("Stop Prompt Response");
}


module.exports = { stopPrompt }