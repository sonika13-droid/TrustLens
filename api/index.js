'use strict';

const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server/server');

let app;

module.exports = (req, res) => {
  if (!app) {
    app = createApp({
      dbPath: process.env.DB_PATH || path.join(os.tmpdir(), 'trustlens.db'),
      trustProxy: true,
    });
  }
  app.server.emit('request', req, res);
};
