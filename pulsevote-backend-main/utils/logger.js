const pino = require("pino");
require("dotenv").config();

const logger = pino({
  level: "info",
}, pino.transport({
  target: "pino-loki",
  options: {
    batching: true,
    interval: 5,
    host: process.env.LOKI_URL,
    endpoint: "/loki/api/v1/push",
    basicAuth: {
      username: process.env.LOKI_USER,
      password: process.env.LOKI_API_KEY
    },
    labels: {
      service_name: "pulsevote-api",
      env: process.env.NODE_ENV
    },
  },
}));

module.exports = logger;

