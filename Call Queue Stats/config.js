const dotenv = require('dotenv');
dotenv.config();

const config = {
    Bot_Id: process.env.BOT_ID,
    Tenant_Id: process.env.TENANT_ID,
    Secret_Bot_Password: process.env.BOT_SECRET,
    Dataverse_Url: process.env.DATAVERSE_URL,
    Call_Track: process.env.CALL_TRACK,
    Call_Drop: process.env.CALL_DROP
}


module.exports = { config }