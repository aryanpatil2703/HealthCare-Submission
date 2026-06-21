const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Starting production build process');

// 1. Validate environment variables
console.log('Checking environment variables');
let envValid = true;
const envErrors = [];
const envWarnings = [];

try {
  // Try to load .env manually if available
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const dotenv = require('dotenv');
    dotenv.config({ path: envPath });
    console.log('Loaded .env file.');
  } else {
    envWarnings.push('.env file not found. Copy .env.example to .env to configure.');
  }

  if (!process.env.OPENAI_API_KEY) {
    envErrors.push('OPENAI_API_KEY is not set (required for AI symptoms analysis).');
    envValid = false;
  }
  if (!process.env.JWT_SECRET) {
    envWarnings.push('JWT_SECRET is not set (will fallback to default secret).');
  }
  if (!process.env.MONGODB_URI) {
    envWarnings.push('MONGODB_URI is not set (will use in-memory database fallback).');
  }
} catch (err) {
  console.warn('Could not run full env validation:', err.message);
}

if (!envValid) {
  console.log('\n Environment validation warnings during build:');
  envErrors.forEach(err => console.log(`   - ${err}`));
  envWarnings.forEach(warn => console.log(`   - ${warn}`));
} else {
  console.log('Environment checks completed (no critical issues).');
}

// 2. Build the frontend (React)
console.log('\nBuilding the React frontend...');
try {
  const clientDir = path.resolve(__dirname, '../../client');
  execSync('npm run build', { cwd: clientDir, stdio: 'inherit' });
  console.log('Frontend build succeeded.');
} catch (error) {
  console.error('Frontend build failed. Please check client console output.');
  process.exit(1);
}

// 3. Create production-ready bundle details & Generate deployment checklist
console.log('Generating deployment checklist');
const checklistPath = path.resolve(__dirname, '../../deployment-checklist.txt');
const checklistContent = `=========================================
      PRODUCTION DEPLOYMENT CHECKLIST
=========================================
Generated on: ${new Date().toISOString()}

1. ENVIRONMENT CONFIGURATION:
   ${process.env.OPENAI_API_KEY ? '[x]' : '[ ]'} Set OPENAI_API_KEY in production env (Required for AI symptoms checker)
   ${process.env.JWT_SECRET ? '[x]' : '[ ]'} Set JWT_SECRET in production env (Use a strong secret key)
   ${process.env.MONGODB_URI ? '[x]' : '[ ]'} Set MONGODB_URI in production env (If empty, falls back to in-memory mode)
   ${process.env.PORT ? '[x]' : '[ ]'} Set PORT in production env (Defaults to 5000)
   ${process.env.CLIENT_URL ? '[x]' : '[ ]'} Set CLIENT_URL in production env (Defaults to http://localhost:5173)

2. SYSTEM CHECKS:
   [ ] Run database migration or verify connection to MongoDB
   [ ] Check that server binds correctly on port
   [ ] Verify the health check endpoint returns 200 OK at /health

3. LAUNCH COMMAND:
   [ ] Start application: "npm start" (server-side)
`;

try {
  fs.writeFileSync(checklistPath, checklistContent);
  console.log(`Deployment checklist saved to: ${checklistPath}`);
} catch (err) {
  console.error('Failed to write deployment checklist:', err.message);
}

console.log('\nProduction build script complete!');
