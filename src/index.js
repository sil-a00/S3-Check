'use strict'
// Check metadata only. Never fetch the object or log its key.
function inspect(record, limit) {
  if (record?.eventSource !== 'aws:s3' || typeof record.eventName !== 'string' || !record.eventName.startsWith('ObjectCreated:'))
    return 'ignored'
  const obj = record.s3?.object
  if (!Number.isSafeInteger(obj?.size) || obj.size < 0 || typeof obj.key !== 'string')
    return 'invalid'
  let key
  try { key = decodeURIComponent(obj.key.replace(/\+/g, ' ')) }
  catch { return 'invalid' }
  if (!key.startsWith('incoming/')) return 'ignored'
  if (obj.size === 0) return 'empty'
  if (obj.size > limit) return 'oversize'
  if (!/\.(csv|json)$/i.test(key)) return 'unsupported'
  return 'accepted'
}

function summarize(event, limit = 5242880) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Invalid size limit')
  if (!Array.isArray(event?.Records)) throw Error('Records array required')
  const counts = {accepted:0, empty:0, oversize:0, unsupported:0, invalid:0, ignored:0}
  for (const record of event.Records) counts[inspect(record, limit)]++
  return counts
}

async function handler(event) {
  if (event?.Event === 's3:TestEvent') return {test:true}
  const result = summarize(event, Number(process.env.MAX_BYTES ?? 5242880))
  console.log(JSON.stringify(result))
  return result
}
module.exports = {handler, summarize, inspect}
if (require.main === module) {
  const fs = require('node:fs')
  const file = process.argv[2] || require.resolve('../sample.json')
  handler(JSON.parse(fs.readFileSync(file,'utf8'))).catch(err => {
    console.error(err.message)
    process.exitCode = 1
  })
}

