fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'croqu3ta_notify'
author 'Croqu3ta'
description 'Croqu3ta Notify · free notifications and key prompts (text help) for any server, standalone'
version '1.0.0'
license 'GPL-3.0'

shared_script 'config.lua'
client_script 'client/main.lua'
server_script 'server/main.lua'

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/app.js',
    'html/fonts/*',
    'html/sounds/*',
}
