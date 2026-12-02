// Run this script to simulate a RAW Wazuh log hitting the SOC backend
fetch('http://127.0.0.1:8011/webhook/wazuh', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    "timestamp": "2026-08-17T12:00:00.000+0000",
    "rule": {
      "level": 12,
      "description": "sshd: brute force attack detected.",
      "id": "5716",
      "firedtimes": 500
    },
    "data": {
      "srcip": "10.0.1.55", // Hits web-prod-01
      "dstuser": "root"
    },
    "decoder": {
      "name": "sshd"
    }
  })
})
.then(res => res.json())
.then(data => console.log('Response:', data))
.catch(err => console.error('Error:', err));
