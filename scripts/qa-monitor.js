require('dotenv').config();
const path = require('path');
const { runFullQaChecks } = require('../utils/qaRunner');

(async () => {
  const baseUrl = process.env.QA_BASE_URL || 'http://localhost:5001';
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  console.log('=== IELTS Mockpoint Automated QA Monitor (Zero AI Cost · Read-Only) ===');

  const report = await runFullQaChecks({
    rootDir: path.resolve(__dirname, '..'),
    baseUrl,
    mongoUri
  });

  report.checks.forEach((c, idx) => {
    console.log(`\n${idx + 1}. ${c.name}`);
    if (c.skipped) console.log(`  [WARN] ${c.summary}`);
    else if (c.ok) console.log(`  [OK]   ${c.summary}`);
    else {
      console.error(`  [FAIL] ${c.summary}`);
      c.issues.forEach(iss => console.error(`         - ${iss}`));
    }
  });

  console.log(`\n=== QA Completed in ${(report.durationMs / 1000).toFixed(1)}s | Failures: ${report.failures} ===`);
  process.exit(report.failures > 0 ? 1 : 0);
})();
