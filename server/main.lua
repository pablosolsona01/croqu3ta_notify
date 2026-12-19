-- Croqu3ta Notify, server: send a notification to one player (or -1 for everyone).
-- exports.croqu3ta_notify:notify(source, 'Paid $545', 'success')
-- exports.croqu3ta_notify:notify(source, { title = 'Purchase', message = 'Paid $545', type = 'success' })
local RES = GetCurrentResourceName()

local function notify(target, data, ntype, duration)
    TriggerClientEvent(RES .. ':notify', target, data, ntype, duration)
end

exports('notify', notify)
exports('Notify', notify)
