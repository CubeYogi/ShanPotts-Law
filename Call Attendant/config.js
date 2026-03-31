const dotenv = require('dotenv');
dotenv.config();

const config = {
    Bot_Id : process.env.BOT_ID,
    Tenant_Id : process.env.TENANT_ID,
    Secret_Bot_Password : process.env.BOT_SECRET,
    Dataverse_Url : process.env.DATAVERSE_URL,
    Call_Attendee : process.env.CALL_ATTENDEE,
    Teams_Calls : process.env.TEAMS_CALLS,
    line1 : process.env.LINE_1,
    line2 : process.env.LINE_2,
    line3 : process.env.LINE_3
}


module.exports = { config }