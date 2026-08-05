import fs from 'fs'
import { messages } from './src/i18n/index.js'

fs.mkdirSync('./src/locales', { recursive: true })
fs.writeFileSync('./src/locales/en.json', JSON.stringify(messages.en, null, 2))
fs.writeFileSync('./src/locales/fr.json', JSON.stringify(messages.fr, null, 2))
fs.writeFileSync('./src/locales/ar.json', JSON.stringify(messages.ar, null, 2))
console.log('Locales extracted successfully.')
