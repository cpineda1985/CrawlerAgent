// Logger utility: consistent format for all modules.
// Format: 2025-10-07T10:30:18.786Z [Module] LEVEL: message
function ts() {
  return new Date().toISOString();
}

function log(level, mod, msg) {
  console.log(`${ts()} [${mod}] ${level}: ${msg}`);
}

function logInfo(mod, msg) { log('INFO', mod, msg); }
function logWarn(mod, msg) { log('WARN', mod, msg); }
function logError(mod, msg) { log('ERROR', mod, msg); }

module.exports = { logInfo, logWarn, logError };
