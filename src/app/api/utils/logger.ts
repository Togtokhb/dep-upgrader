import winston from 'winston';

const { combine, timestamp, errors, json, simple, colorize } = winston.format;

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(errors({ stack: true }), timestamp(), json()),
  defaultMeta: { service: 'dep-upgrader' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: process.env.NODE_ENV === 'development' ? combine(colorize(), simple()) : json()
    })

    // Write error logs to file in production
    // ...(process.env.NODE_ENV === 'production'
    //   ? [
    //       new winston.transports.File({
    //         filename: 'logs/error.log',
    //         level: 'error'
    //       }),
    //       new winston.transports.File({
    //         filename: 'logs/combined.log'
    //       })
    //     ]
    //   : [])
  ]
});

export default logger;
