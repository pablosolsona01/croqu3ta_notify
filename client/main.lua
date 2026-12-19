-- Croqu3ta Notify, client. Standalone: no framework, no ox_lib.
local RES = GetCurrentResourceName()
local ready, queue = false, {}

local function send(msg)
    if not ready then queue[#queue + 1] = msg return end
    SendNUIMessage(msg)
end

RegisterNUICallback('ready', function(_, cb)
    ready = true
    SendNUIMessage({ action = 'config', volume = Config.Volume, position = Config.Position, helpPosition = Config.HelpPosition, max = Config.MaxVisible, types = Config.Types })
    for _, m in ipairs(queue) do SendNUIMessage(m) end
    queue = {}
    cb({ ok = true })
end)

-- ---------------------------------------------------------------- notifications

local function typeOf(t)
    t = type(t) == 'string' and t:lower() or 'info'
    t = Config.TypeAliases[t] or t
    return Config.Types[t] and t or 'info'
end

-- notify('Text', 'success', 4000)  or  notify({ message, title, type, duration, icon, color, sound })
-- type also accepts 'custom' with your own icon (built-in name or image URL) and color.
local function notify(data, ntype, duration)
    if type(data) ~= 'table' then
        data = { message = tostring(data or ''), type = ntype, duration = duration }
    end
    local custom = data.type == 'custom' or data.color ~= nil
    local t = typeOf(data.type)
    local def = Config.Types[t]
    local msg = {
        action = 'notify',
        type = custom and 'custom' or t,
        title = data.title,
        message = tostring(data.message or data.description or ''),
        duration = tonumber(data.duration) or Config.Duration,
        icon = data.icon or def.icon,
        color = data.color or def.color,
        label = def.label,
    }
    if msg.message == '' and not msg.title then return end
    if Config.Sounds and data.sound ~= false then
        msg.sound = type(data.sound) == 'string' and data.sound or (custom and 'custom' or def.sound)
    end
    send(msg)
end

exports('notify', notify)
exports('Notify', notify)
RegisterNetEvent(RES .. ':notify', notify)

-- ---------------------------------------------------------------- key prompts (text help)

local helps = {}

-- '[E] Open shop' -> { key = 'E', label = 'Open shop' }, so lib.showTextUI-style strings work as they are.
local function parse(text)
    local key, label = tostring(text):match('^%s*%[([^%]]+)%]%s*%-?%s*(.*)$')
    if key then return { key = key, label = label } end
    return { label = tostring(text) }
end

local function normalize(prompts)
    if type(prompts) ~= 'table' then return { parse(prompts) } end
    if prompts.label or prompts.key then return { prompts } end
    local out = {}
    for i, p in ipairs(prompts) do out[i] = type(p) == 'table' and p or parse(p) end
    return out
end

-- showHelp('shop', '[E] Open shop')  or  showHelp('shop', { { key = 'E', label = 'Open shop' }, { key = 'H', label = 'Lockpick', disabled = true, reason = 'Needs lockpick' } })
local function showHelp(id, prompts)
    if prompts == nil then prompts, id = id, 'default' end
    local list = normalize(prompts)
    local clean = {}
    for i, p in ipairs(list) do
        clean[i] = { key = p.key and tostring(p.key) or nil, label = tostring(p.label or ''), disabled = p.disabled == true, reason = p.reason, hold = p.hold == true }
    end
    helps[id] = true
    send({ action = 'help', id = tostring(id), prompts = clean })
end

local function hideHelp(id)
    id = id or 'default'
    if not helps[id] then return end
    helps[id] = nil
    send({ action = 'helpHide', id = tostring(id) })
end

local function isHelpOpen(id) return helps[id or 'default'] == true end

exports('showHelp', showHelp)
exports('hideHelp', hideHelp)
exports('isHelpOpen', isHelpOpen)

-- Hold-to-confirm prompt. Blocks the calling thread until the key is held for `duration` ms (true),
-- released early or the prompt hidden (false). opts: { id, key, control, label, duration }
-- local ok = exports.croqu3ta_notify:holdHelp({ key = 'G', control = 47, label = 'Hold to rob', duration = 3000 })
local function holdHelp(opts)
    local id = tostring(opts.id or 'hold')
    local control, duration = tonumber(opts.control) or 38, tonumber(opts.duration) or 2000
    showHelp(id, { { key = opts.key or 'E', label = opts.label or '', hold = true } })
    local start
    while helps[id] do
        if IsControlPressed(0, control) or IsDisabledControlPressed(0, control) then
            start = start or GetGameTimer()
            local pct = math.min(1.0, (GetGameTimer() - start) / duration)
            send({ action = 'helpProgress', id = id, index = 1, pct = pct })
            if pct >= 1.0 then
                hideHelp(id)
                return true
            end
        elseif start then
            send({ action = 'helpProgress', id = id, index = 1, pct = 0 })
            hideHelp(id)
            return false
        end
        Wait(0)
    end
    return false
end

exports('holdHelp', holdHelp)

AddEventHandler('onResourceStop', function(name)
    if name ~= RES then return end
    helps = {}
end)

-- ---------------------------------------------------------------- demo

if Config.DemoCommand then
    RegisterCommand(Config.DemoCommand, function()
        CreateThread(function()
            notify({ type = 'info', message = 'Your vehicle was taken to the impound.' })
            Wait(700)
            notify({ type = 'success', title = 'Purchase', message = 'Paid $545 by card.' })
            Wait(700)
            notify({ type = 'error', message = 'Not enough cash.' })
            Wait(300)
            notify({ type = 'error', message = 'Not enough cash.' })
            Wait(700)
            notify({ type = 'warning', message = 'Your armour is about to break.' })
            Wait(700)
            notify({ type = 'custom', title = "Benny's Motorworks", message = 'We just opened. Come and tune your car.', icon = 'wrench', color = '#c39bff' })
            Wait(900)
            showHelp('demo', {
                { key = 'E', label = 'Open shop' },
                { key = 'H', label = 'Lockpick', disabled = true, reason = 'Needs lockpick' },
            })
            local ok = holdHelp({ id = 'demo_hold', key = 'G', control = 47, label = 'Hold to rob', duration = 2500 })
            hideHelp('demo')
            notify(ok and { type = 'success', message = 'Held to the end.' } or { type = 'warning', message = 'Released too early.' })
        end)
    end, false)
end
