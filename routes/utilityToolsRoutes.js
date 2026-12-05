const express = require("express");
const router = express.Router();
const utilityToolsController = require("../controllers/utilityToolsController");

router.post("/dns-lookup", utilityToolsController.dnsLookup);
router.post("/http-headers", utilityToolsController.httpHeaders);
router.post("/hmac", utilityToolsController.generateHmac);
router.get("/ip", utilityToolsController.getIpInfo);

module.exports = router;

