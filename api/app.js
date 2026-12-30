var createError = require('http-errors');
var express = require('express');
var path = require('path');
var logger = require('morgan');
var cors = require('cors');
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch (err) {
  if (err.code !== 'ENOENT' && err.code !== 'ERR_ENOENT') {
    throw err;
  }
}
var apiHeartbeatRouter = require('./routes/api_heartbeat.js');
var likeRouter = require('./routes/like.js');
var weddingRouter = require('./routes/wedding.js');
var app = express();
app.set('trust proxy', 1);

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
// The live site shares the API's address, so only local development needs this.
app.use(cors({
  origin: /^http:\/\/localhost(:\d+)?$/,
  credentials: true,
}));
app.use('/api/api_heartbeat', apiHeartbeatRouter);
app.use('/api/like', likeRouter);
app.use('/api/wedding', weddingRouter);

// removes 304 error
app.disable('etag');

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler, which never sends the stack to the browser
app.use(function (err, req, res, next) {
  if (!err.status || err.status >= 500) {
    console.error(err);
  }
  res.status(err.status || 500).json({ ok: false });
});

module.exports = app;
