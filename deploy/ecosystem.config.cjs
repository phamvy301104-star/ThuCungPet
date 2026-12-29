// pm2 start deploy/ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: 'dichvupet-api',
      cwd: __dirname + '/../backend', // YOLO_MODEL_PATH va uploads tinh tu thu muc backend
      script: 'dist/server.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '1500M',
      autorestart: true,
    },
  ],
};
