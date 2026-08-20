import path from 'path';

export const config = {
  port: Number(process.env.LPM_PORT) || 3000,
  host: '127.0.0.1',
  dataDir: process.env.LPM_DATA_DIR || path.resolve('./data'),
  dbFile: 'local-pm.sqlite',
};
