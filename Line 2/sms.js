const { SmsClient } = require('@azure/communication-sms');

const { config } = require('./config')
const { smsLog } = require('./dataverse_log')

// This code retrieves your connection string from an environment variable.
const connectionString = config.acs_cs;

const smsClient = new SmsClient(connectionString);

async function sms(CommID, CallerNo, phrase) {
    let message = '';
    switch(phrase){
        case "Case Status":
            message = `You can check your Case Status at ${config.case_status_link}\n Thankyou for Contacting ShanPotts Law Office`
            break;
        default:
            message = "Thankyou for Contacting ShanPotts Law Office";

    }
    try{
        const sms_response = await smsClient.send({
            from: "+18667408667",
            to: [CallerNo],
            message: message
          });
        console.log("SMS Send ", sms_response);
        smsLog(CommID, phrase, CallerNo)
    }catch(e){ console.log("error sms : ", e)}
}

module.exports = { sms }
