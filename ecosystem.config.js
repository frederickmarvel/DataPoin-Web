module.exports = {
  apps: [
    {
      name: 'dupoin-server',
      script: 'server.js',
      cwd: '/home/ubuntu/dupoin-data',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/home/ubuntu/dupoin-data/logs/server-error.log',
      out_file: '/home/ubuntu/dupoin-data/logs/server-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
