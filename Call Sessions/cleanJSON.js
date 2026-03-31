const { config } = require("./config");
const { logSessions } = require("./logSessions");

// Helper to transform associatedIdentity
function getAssociatedIdentity(identity) {
    if (!identity || !identity['@odata.type']) return null;

    if (identity['@odata.type'] === '#microsoft.graph.userIdentity') {
        return { type: 'userIdentity', value: identity.displayName };
    }

    if (identity['@odata.type'] === '#microsoft.graph.communicationsPhoneIdentity') {
        return { type: 'communicationsPhoneIdentity', value: identity.id };
    }

    return null;
}
async function getCleanJson(data, callID, startTime) {
    const phone = data.filter(
        record => record?.caller?.associatedIdentity?.["@odata.type"] === "#microsoft.graph.communicationsPhoneIdentity"
    ).map(record => record.caller.identity?.phone?.id);
    const processed = data
        .map(item => {
            const result = { id: item.id, start: item.startDateTime, end: item.endDateTime, };

            if (item.caller?.userAgent?.role) {
                result.callerUserAgentRole = item.caller.userAgent.role;
            }

            const callerAssoc = getAssociatedIdentity(item.caller?.associatedIdentity);
            if (callerAssoc) {
                result.callerAssociatedIdentity = callerAssoc;
            }

            if (item.callee?.userAgent?.role) {
                result.calleeUserAgentRole = item.callee.userAgent.role;
            }

            const calleeAssoc = getAssociatedIdentity(item.callee?.associatedIdentity);
            if (calleeAssoc) {
                result.calleeAssociatedIdentity = calleeAssoc;
            }

            result.startDateTime = item.startDateTime; // Keep for sorting

            return result;
        })
        .filter(item => {
            const assoc = item.calleeAssociatedIdentity;

            if (!assoc) {
                // Only allow if callerAssociatedIdentity is type 'userIdentity' and value is not null
                return item.callerAssociatedIdentity?.type === 'userIdentity' && item.callerAssociatedIdentity?.value != null;
            }

            // Otherwise, allow if calleeAssociatedIdentity is type 'userIdentity'
            return assoc.type === 'userIdentity';
        })
        .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime))
        .map(({ startDateTime, ...rest }) => rest); // Remove startDateTime from output

    //console.log(JSON.stringify(processed, null, 2));

    await logSessions(config.Call_Sessions, processed, callID, phone[0], startTime)
    //console.log("Id:%s,original Id:%s, PhoneNumber:%s",processed[0].id, callID, processed[0].callerAssociatedIdentity.value);
}

module.exports = { getCleanJson };