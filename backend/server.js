import express from 'express';
import cors from 'cors';
import { execFile } from 'child_process';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.ALLOWED_ORIGIN || '*'
    : 'http://localhost:5173'
}));
app.use(express.json());

// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
}

// Compile the C++ loader if not already compiled
const loaderSrc = path.join(__dirname, 'loader.cpp');
const loaderBin = path.join(__dirname, 'loader');

function compileLoader() {
  return new Promise((resolve, reject) => {
    console.log('⚙ Compiling C++ Absolute Loader...');
    execFile('g++', ['-o', loaderBin, loaderSrc, '-std=c++17'], (error, stdout, stderr) => {
      if (error) {
        console.error('✗ Compilation failed:', stderr);
        reject(new Error(stderr));
      } else {
        console.log('✓ Loader compiled successfully');
        resolve();
      }
    });
  });
}

// API endpoint: Load object code using C++ engine
app.post('/api/load', async (req, res) => {
  const { objectCode } = req.body;

  if (!objectCode || typeof objectCode !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid objectCode' });
  }

  // Ensure loader is compiled
  if (!existsSync(loaderBin)) {
    try {
      await compileLoader();
    } catch (err) {
      return res.status(500).json({ error: 'Failed to compile loader: ' + err.message });
    }
  }

  // Execute the C++ loader with object code piped to stdin
  const child = execFile(loaderBin, [], { timeout: 5000 }, (error, stdout, stderr) => {
    if (error) {
      console.error('Loader error:', error.message);
      return res.status(500).json({ error: 'Loader execution failed: ' + error.message });
    }

    try {
      const result = JSON.parse(stdout);
      res.json(result);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr.message);
      console.error('Raw output:', stdout);
      res.status(500).json({ error: 'Failed to parse loader output' });
    }
  });

  // Send object code to stdin
  child.stdin.write(objectCode);
  child.stdin.end();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', engine: 'C++ Absolute Loader' });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Catch-all: serve React app for any non-API route in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist', 'index.html'));
  });
}

// Start server
async function start() {
  try {
    await compileLoader();
  } catch (err) {
    console.warn('⚠ Could not compile loader on startup (will retry on request)');
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Memory Control System API`);
    console.log(`   Backend running on http://localhost:${PORT}`);
    console.log(`   POST /api/load — Load object code\n`);
  });
}

start();
