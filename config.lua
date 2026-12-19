Config = {}

-- Where notifications appear: 'top-center', 'top-right', 'top-left', 'bottom-center', 'bottom-right', 'bottom-left'.
-- Dónde salen las notificaciones.
Config.Position = 'top-center'

-- Where key prompts (text help) appear: 'right' (beside the player), 'left', 'bottom' (above the minimap line).
-- Dónde salen los avisos de tecla.
Config.HelpPosition = 'right'

-- Default time on screen (ms) and how many notifications can be visible at once.
-- Tiempo por defecto en pantalla (ms) y máximo visible a la vez.
Config.Duration = 5000
Config.MaxVisible = 5

-- Short, soft chime per type (html/sounds/<name>.wav, original sounds made for Croqu3ta). false to mute.
-- Volume 0.0-1.0. / Sonido suave por tipo y volumen.
Config.Sounds = true
Config.Volume = 0.35

-- Types. color = accent (state colour), icon = built-in icon name (see html/app.js ICONS) or an image URL,
-- sound = file name in html/sounds (or false), label = small caption above the message when no title is given (false to hide it).
-- Tipos: color de acento, icono y etiqueta.
Config.Types = {
    info    = { color = '#f2f2f3', icon = 'bell',  label = 'Info',    sound = 'info' },
    success = { color = '#6ee7a8', icon = 'check', label = 'Success', sound = 'success' },
    error   = { color = '#ff7a6b', icon = 'x',     label = 'Error',   sound = 'error' },
    warning = { color = '#ffc44d', icon = 'alert', label = 'Warning', sound = 'warning' },
}

-- Words other scripts send as a type, mapped to ours (ox_lib, ESX and QBCore names).
Config.TypeAliases = { primary = 'info', inform = 'info', ['info'] = 'info', success = 'success', error = 'error', warning = 'warning', warn = 'warning' }

-- '/notifydemo' shows every type and the key prompts, for testing and recording. false to disable.
-- Comando de demostración. false para quitarlo.
Config.DemoCommand = 'notifydemo'
