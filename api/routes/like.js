var express = require('express');
var router = express.Router();
const db = require('../db');

router.post('/', function (req, res) {
  const page = req.body.page;
  if (!page) {
    return res.status(400).json({ ok: false });
  }
  const sql = `UPDATE likes SET numlikes = numlikes + 1 WHERE pagename = ?`;

  db.prepare(sql).run(page);
  console.log(`${page} now has 1 more like. ${new Date()}`);
  res.send('success');
});

router.post('/unlike', function (req, res) {
  const page = req.body.page;
  if (!page) {
    return res.status(400).json({ ok: false });
  }
  const sql = `UPDATE likes SET numlikes = numlikes - 1 WHERE pagename = ?`;

  db.prepare(sql).run(page);
  console.log(`${page} now has 1 less like. ${new Date()}`);
  res.send('success');
});

router.post('/get', function (req, res) {
  const page = req.body.page;
  if (!page) {
    return res.status(400).json({ ok: false });
  }
  const sql = `SELECT numlikes FROM likes WHERE pagename = ?`;

  res.json(db.prepare(sql).all(page));
});

module.exports = router;
