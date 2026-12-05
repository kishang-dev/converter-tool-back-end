const dns = require("dns").promises;
const crypto = require("crypto");

exports.dnsLookup = async (req, res) => {
  try {
    const { domain } = req.body;
    if (!domain || typeof domain !== "string") {
      return res.status(400).json({ success: false, message: "Domain is required" });
    }
    const clean = domain.replace(/^https?:\/\//, "").split("/")[0].trim();
    const [a, mx, txt, ns] = await Promise.allSettled([
      dns.resolve4(clean),
      dns.resolveMx(clean),
      dns.resolveTxt(clean),
      dns.resolveNs(clean),
    ]);
    res.json({
      success: true,
      domain: clean,
      records: {
        A: a.status === "fulfilled" ? a.value : [],
        MX: mx.status === "fulfilled" ? mx.value : [],
        TXT: txt.status === "fulfilled" ? txt.value : [],
        NS: ns.status === "fulfilled" ? ns.value : [],
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.httpHeaders = async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ success: false, message: "URL is required" });
    }
    const target = url.startsWith("http") ? url : `https://${url}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(target, { method: "HEAD", signal: controller.signal });
    clearTimeout(timeout);
    const headers = {};
    response.headers.forEach((v, k) => {
      headers[k] = v;
    });
    res.json({ success: true, status: response.status, statusText: response.statusText, headers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateHmac = (req, res) => {
  try {
    const { text = "", secret = "", algorithm = "sha256" } = req.body;
    const allowed = ["sha256", "sha512", "sha1", "md5"];
    const alg = allowed.includes(algorithm) ? algorithm : "sha256";
    const hmac = crypto.createHmac(alg, secret).update(text).digest("hex");
    res.json({ success: true, algorithm: alg, hmac });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getIpInfo = (req, res) => {
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
  res.json({
    success: true,
    ip,
    userAgent: req.headers["user-agent"] || "",
    acceptLanguage: req.headers["accept-language"] || "",
  });
};

