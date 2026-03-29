
import 'dotenv/config';
import app from "./app.js";
import { testConnection } from './config/db.js';
// ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
// ── Start Server ──────────────────────────────────────────────
const startServer = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`\n🚀 ServicePro API started`);
    console.log(`   Port:        http://localhost:${PORT}`);
    console.log(`   Health:      http://localhost:${PORT}/health`);
    console.log(`   Environment: ${process.env.NODE_ENV}\n`);
  });
};

startServer();