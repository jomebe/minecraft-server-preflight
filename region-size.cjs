const fs = require('node:fs')
const path = require('node:path')

function inventory(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !/^r\.-?\d+\.-?\d+\.mca$/.test(entry.name)) continue
    files.push({ name: entry.name, bytes: fs.statSync(path.join(dir, entry.name)).size })
  }
  files.sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name))
  return {
    count: files.length,
    bytes: files.reduce((sum, file) => sum + file.bytes, 0),
    largest: files.slice(0, 5)
  }
}

if (require.main === module) {
  if (process.argv.length !== 3) {
    console.error('Usage: node region-size.cjs <region-folder>')
    process.exitCode = 1
  } else {
    try {
      const result = inventory(process.argv[2])
      if (!result.count) throw Error('No matching files. Check the region folder.')
      console.log(JSON.stringify(result, null, 2))
    } catch (err) {
      console.error(err.message)
      process.exitCode = 1
    }
  }
}
module.exports = inventory
