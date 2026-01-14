# TP-Link Tapo P125M Local Control with Node-RED (Raspberry Pi)

This project provides **local (LAN) on/off control** of **TP-Link Tapo smart plugs (P125M)** from **Node-RED**, running natively on **Raspberry Pi OS**.

No Home Assistant or Matter required.   
No cloud dependency once credentials are set.

It works on **Raspberry Pi 3 (armv7 / 32-bit)**, where Matter containers are not supported.

---

## What this does

- Controls a **TP-Link Tapo P125M** outlet directly over your LAN
- Uses a small **Node.js CLI script** (`tapo.js`)
- Node-RED calls the script via an **exec** node
- Returns **JSON output** that Node-RED can parse
- Supports:
  - `on`
  - `off`
  - `status`

---

## Requirements

- Raspberry Pi running **Raspberry Pi OS**
- **Node.js 18+** (Node 20 works)
- **Node-RED (native install)**
- TP-Link **Tapo P125M** smart plug
- Tapo account email + password
- Plug must already be set up and working in the **Tapo mobile app**

---

## Why not Matter or Home Assistant?

The Matter server images provided by Home Assistant **do not support armv7 (32-bit)**.  
Raspberry Pi 3 cannot run Matter Server containers.

This approach:

- Is local and fast
- Avoids Docker + firewall complexity
- Integrates cleanly with Node-RED automations

---

## Installation

### 1) Create the working directory

```bash
sudo mkdir -p /opt/tapo
sudo chown -R pi:pi /opt/tapo
cd /opt/tapo
```

---

### 2) Install the Tapo control library

```bash
npm init -y
npm install tp-link-tapo-connect
```

---

### 3) Create the control script

Create `/opt/tapo/tapo.js`:

```bash
nano /opt/tapo/tapo.js
```

Paste the following:

```js
#!/usr/bin/env node
"use strict";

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
    throw new Error("Usage: tapo.js <on|off|status>");
  }

  const device = await loginDeviceByIp(email, password, ip);

  if (cmd === "on") await device.turnOn();
  if (cmd === "off") await device.turnOff();

  const info = await device.getDeviceInfo();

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
```

Make it executable:

```bash
chmod +x /opt/tapo/tapo.js
```

---

### 4) Create the environment file (credentials)

Create `/opt/tapo/.env`:

```bash
nano /opt/tapo/.env
```

Example:

```bash
export TAPO_EMAIL="you@example.com"
export TAPO_PASSWORD="your_tapo_password"
export TAPO_IP="192.168.1.50"
```

Secure it:

```bash
chmod 600 /opt/tapo/.env
chown pi:pi /opt/tapo/.env
```

---

## Test from the command line

```bash
bash -lc 'source /opt/tapo/.env && node /opt/tapo/tapo.js status'
bash -lc 'source /opt/tapo/.env && node /opt/tapo/tapo.js on'
bash -lc 'source /opt/tapo/.env && node /opt/tapo/tapo.js off'
```

---

## Node-RED Notes

- Use **exec nodes with spawn disabled**
- Buffer stdout before JSON parsing
- Node-RED user must have read access to `/opt/tapo/.env`

Check Node-RED user:
```bash
ps -o user= -C node-red
```

---

## Sample Node-RED Control Flow

See the file Node-Red-Tapo-P125M.json for a sample Node-RED plug flow.

---

## Security

- Credentials stored outside flows
- No cloud calls after authentication
- Local LAN only

---

## Supported Devices

- **Tapo P125M** (confirmed)
- Other Tapo plugs may work but are not guaranteed

___

## Support This Project

If you find this useful, star ⭐ the repo! It helps others discover it.

---

## More Info

Blog: https://hamradiohacks.blogspot.com

GitHub: https://github.com/n3bkv

---
