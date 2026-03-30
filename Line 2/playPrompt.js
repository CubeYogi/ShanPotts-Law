const { config, Language_Container} = require('./config');

const basePath = config.Base_Path;
const PromptUrl = config.Prompt_Url;


async function playPrompt(CommID, accessToken, language, prompt) {
    const playPromptgraphURL = basePath + CommID + '/playPrompt';
    const uri = `${PromptUrl}/${language}/${prompt}`;

    console.log("PlayPrompt ", prompt);

    if(language == ''){
        language = Language_Container.en;
    }

    //PayLoad to sent in API Call
    let playPromptPayload = {
        "clientContext": `playprompt-${CommID}}`,
        "prompts": [
            {
                "@odata.type": "#microsoft.graph.mediaPrompt",
                "mediaInfo": {
                    "@odata.type": "#microsoft.graph.mediaInfo",
                    "uri": `${uri}`,
                    "resourceId": `playprompt-${CommID}-${Date.now()}`
                }
            }
        ],
        "loop": false
    };

    //API Call
    let response = await fetch(playPromptgraphURL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': "Bearer " + accessToken,
        },
        body: JSON.stringify(playPromptPayload)
    });
    
    let promptResponse = await response.json();
    //console.log(JSON.stringify(promptResponse,null,2))

}


module.exports = { playPrompt };