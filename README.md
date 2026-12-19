# Croqu3ta Notify

![Croqu3ta Notify in game: notifications at the top and key prompts beside the player](media/notify.webp)

Free and open-source notifications and key prompts (text help) for FiveM, with a minimal, modern UI. **Standalone**: no framework, no ox_lib, no dependencies. Drop it in and call one export.

## Features

- **Notifications.** Info, success, error and warning, plus `custom` with your own icon, colour and title. A small caption, the message and a thin line that runs out with the time left.
- **No spam.** The same notification sent again is grouped with a counter (×3) instead of stacking.
- **Key prompts.** "E · Open shop" beside the player. Several at once, a locked state with the reason ("Needs lockpick"), and a **hold-to-confirm** prompt whose key fills up while you hold it.
- **Drop-in for TextUI strings.** `'[E] Open shop'` is read as key `E` and label `Open shop`, so text written for ox_lib TextUI works as it is.
- **Soft sounds.** A short, quiet chime per type, made for Croqu3ta (not GTA sounds). Volume and mute in the config.
- **Positions.** Notifications in any corner or top/bottom centre; prompts right, left or bottom.
- **Accepts other scripts' type names.** `primary`, `inform`, `warn`… are mapped for you.
- **`/notifydemo`** shows every type and prompt, for testing or recording.

## Install

1. Download the latest release and put the folder in your `resources`. Keep its name: **`croqu3ta_notify`**.
2. Add `ensure croqu3ta_notify` to `server.cfg`.
3. Restart and type `/notifydemo`.

Croqu3ta Garage, Fishing and Shops use it on their own when it is running (`Config.Notify = 'auto'`).

## Usage

### Notifications

```lua
-- Client
exports.croqu3ta_notify:notify('Paid $545 by card.', 'success')
exports.croqu3ta_notify:notify({ title = 'Purchase', message = 'Paid $545 by card.', type = 'success', duration = 4000 })
exports.croqu3ta_notify:notify({ type = 'custom', title = "Benny's Motorworks", message = 'We just opened.', icon = 'wrench', color = '#c39bff' })

-- Server (source, or -1 for everyone)
exports.croqu3ta_notify:notify(source, 'Not enough cash.', 'error')
exports.croqu3ta_notify:notify(source, { title = 'Garage', message = 'Vehicle stored.', type = 'success' })
```

| Field | Meaning |
| --- | --- |
| `message` | The text. |
| `title` | Caption above the message. Without it, the type's label is used. |
| `type` | `info`, `success`, `error`, `warning` or `custom`. |
| `duration` | Milliseconds on screen. Default `Config.Duration`. |
| `icon` | A built-in name (`bell`, `check`, `x`, `alert`, `info`, `wrench`, `car`, `cart`, `store`, `money`, `card`, `fish`, `phone`, `shield`, `lock`, `key`, `user`, `star`) or an image URL (`nui://my_resource/icon.png`). |
| `color` | Accent colour, for `custom`. |
| `sound` | A file name in `html/sounds`, or `false` for silence. |

### Key prompts

```lua
-- One prompt (ox_lib TextUI style string)
exports.croqu3ta_notify:showHelp('my_shop', '[E] Open shop')

-- Several, one locked with a reason
exports.croqu3ta_notify:showHelp('my_door', {
    { key = 'E', label = 'Open door' },
    { key = 'H', label = 'Lockpick', disabled = true, reason = 'Needs lockpick' },
})

exports.croqu3ta_notify:hideHelp('my_shop')
exports.croqu3ta_notify:isHelpOpen('my_shop') -- true / false

-- Hold to confirm: waits until the key is held for `duration` ms (true) or released early (false)
local ok = exports.croqu3ta_notify:holdHelp({ key = 'G', control = 47, label = 'Hold to rob', duration = 3000 })
```

Give each script its own `id`, so prompts from different scripts don't hide each other.

### Use it from ESX, QBCore or ox_lib

To send your framework's own notifications here, point them to the export. Examples:

```lua
-- es_extended/client/functions.lua → ESX.ShowNotification
function ESX.ShowNotification(message, notifyType, length)
    return exports.croqu3ta_notify:notify(message, notifyType, length)
end

-- qb-core/client/functions.lua → QBCore.Functions.Notify
function QBCore.Functions.Notify(text, texttype, length)
    if type(text) == 'table' then text = text.text end
    return exports.croqu3ta_notify:notify(text, texttype, length)
end
```

## Configuration

`config.lua` (comments in English and Spanish):

| Option | What it does |
| --- | --- |
| `Config.Position` | `top-center`, `top-right`, `top-left`, `bottom-center`, `bottom-right`, `bottom-left`. |
| `Config.HelpPosition` | `right`, `left` or `bottom`. |
| `Config.Duration` | Default time on screen (ms). |
| `Config.MaxVisible` | Notifications on screen at once; the oldest leave first. |
| `Config.Sounds`, `Config.Volume` | Chimes on or off, and their volume (0.0–1.0). |
| `Config.Types` | Colour, icon, label and sound of each type. |
| `Config.TypeAliases` | Type names from other scripts mapped to ours. |
| `Config.DemoCommand` | Name of the demo command, or `false`. |

## Credits

- Fonts: Inter and Barlow Condensed, under the SIL Open Font License (`html/fonts`).
- Sounds: made for this project, under the same license as the code.

## License

GPL-3.0. Free to use on any server, including commercial ones. If you share a modified version, share its source too.

Part of the free **Croqu3ta** scripts: [Garage](https://github.com/pablosolsona01/croqu3ta_garage), [Fishing](https://github.com/pablosolsona01/croqu3ta_fishing), [Shops](https://github.com/pablosolsona01/croqu3ta_shops).
