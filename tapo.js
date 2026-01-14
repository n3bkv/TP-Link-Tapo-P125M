#!/usr/bin/env node
"use strict";

/**
 * Simple CLI for TP-Link Tapo plugs using tp-link-tapo-connect
 * Usage:
 *   node /opt/tapo/tapo.js on
 *   node /opt/tapo/tapo.js off
 *   node /opt/tapo/tapo.js status
 *
 * Env vars required:
 *   TAPO_EMAIL, TAPO_PASSWORD, TAPO_IP
 */

const { loginDeviceByIp } = require("tp-link-tapo-connect");

async function main() {
  const cmd = (process.argv[2] || "").toLowerCase();
  const email = process.env.TAPO_EMAIL;
  const password = process.env.TAPO_PASSWORD;
  const ip = process.env.TAPO_IP;

  if (!email || !password || !ip) {
    throw new Error("Missing env vars. Need TAPO_EMAIL, TAPO_PASSWORD, TAPO_IP");
  }
  if (!["on", "off", "status"].includes(cmd)) {
    throw new Error('Usage: tapo.js <on|off|status>');
  }

  const device = await loginDeviceByIp(email, password, ip);

  if (cmd === "on") await device.turnOn();
  if (cmd === "off") await device.turnOff();

  const info = await device.getDeviceInfo();

  // Normalize a tiny response for Node-RED
  const out = {
    ok: true,
    cmd,
    ip,
    device_on: info?.result?.device_on ?? info?.device_on ?? null,
    model: info?.result?.model ?? info?.model ?? null,
    raw: info
  };

  process.stdout.write(JSON.stringify(out));
}

main().catch((err) => {
  const out = { ok: false, error: String(err?.message || err) };
  process.stdout.write(JSON.stringify(out));
  process.exit(1);
});
