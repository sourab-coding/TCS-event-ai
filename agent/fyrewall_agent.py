import psutil
import requests
import time
import platform
import socket
import json

API_URL = "http://localhost:8011/api/v1/telemetry/ingest"
API_KEY = "dummy_key_for_now"
POLL_INTERVAL = 10  # Seconds

def get_system_info():
    return {
        "host": socket.gethostname(),
        "os": f"{platform.system()} {platform.release()}"
    }

def collect_process_telemetry():
    processes = []
    # Collect up to 20 random processes to avoid massive payloads for demo
    count = 0
    for proc in psutil.process_iter(['pid', 'name', 'cmdline', 'username']):
        try:
            info = proc.info
            # Filter out some very common noise or just include everything
            processes.append({
                "pid": info['pid'],
                "name": info['name'],
                "cmdline": " ".join(info['cmdline']) if info['cmdline'] else "",
                "user": info['username']
            })
            count += 1
            if count >= 20: 
                break
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            pass
    return processes

def collect_network_telemetry():
    connections = []
    count = 0
    for conn in psutil.net_connections(kind='inet'):
        try:
            if conn.status == 'ESTABLISHED':
                connections.append({
                    "fd": conn.fd,
                    "family": str(conn.family),
                    "type": str(conn.type),
                    "laddr": f"{conn.laddr.ip}:{conn.laddr.port}" if conn.laddr else "",
                    "raddr": f"{conn.raddr.ip}:{conn.raddr.port}" if conn.raddr else "",
                    "status": conn.status,
                    "pid": conn.pid
                })
                count += 1
                if count >= 10:
                    break
        except (psutil.AccessDenied, Exception):
            pass
    return connections

def run_agent():
    print("========================================")
    print(" FyreWall Endpoint Agent (Python)")
    print(f" Target: {API_URL}")
    print("========================================")
    
    sys_info = get_system_info()
    print(f"Host: {sys_info['host']} | OS: {sys_info['os']}")
    
    while True:
        print(f"[{time.strftime('%X')}] Collecting telemetry...")
        processes = collect_process_telemetry()
        networks = collect_network_telemetry()
        
        payload = {
            "host": sys_info['host'],
            "os": sys_info['os'],
            "data": {
                "process": processes,
                "network": networks
            }
        }
        
        try:
            response = requests.post(
                API_URL, 
                json=payload, 
                headers={"Authorization": f"Bearer {API_KEY}"},
                timeout=5
            )
            if response.status_code == 200:
                print(f" -> Successfully sent {len(processes)} process and {len(networks)} network events.")
            else:
                print(f" -> Failed to send telemetry. Server responded: {response.status_code}")
        except requests.exceptions.RequestException as e:
            print(f" -> Connection error: {e}")
            
        time.sleep(POLL_INTERVAL)

if __name__ == "__main__":
    run_agent()
