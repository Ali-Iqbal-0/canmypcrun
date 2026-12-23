const express = require('express');
const router = express.Router();
const { getCpus, getGpus } = require('../store');

router.get('/cpus', async (req, res) => res.json(await getCpus()));
router.get('/gpus', async (req, res) => res.json(await getGpus()));

module.exports = router;
