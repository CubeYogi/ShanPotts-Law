const { SmsClient } = require('@azure/communication-sms');

const { config } = require('./config')
const { smsLog } = require('./dataverseLog')

// This code retrieves your connection string from an environment variable.
const connectionString = config.acs_cs;

const smsClient = new SmsClient(connectionString);

async function sms(CommID, CallerNo, phrase) {
    let message = '';
    switch(phrase){
        case "New Client":
            message = `You can book your session at ${config.booking_link}\n Thank you for contacting Shan Potts Law Offices`
            break;
        case "Case Status":
            message = `You can check your Case Status at ${config.case_status_link}\n Thank you for contacting Shan Potts Law Offices`
            break;
        case "Office Location":
            message = `Our office is open Monday through Friday from 9 AM to 5 PM. We are located at 701 N Brand Blvd, Suite 270, Glendale CA 91203.\nMap Link : ${config.office_location_link}\n Thank you for contacting Shan Potts Law Offices`
            break;
        default:
            message = "Thank you for contacting Shan Potts Law Offices";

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
