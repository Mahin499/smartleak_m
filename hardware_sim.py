import time
import random
import csv
import os

# CONFIGURATION
DATA_FILE = 'sensor_data.csv'
NODES = ["Node-A (Main Valve)", "Node-B (Hostel)", "Node-C (Canteen)", "Node-D (Lab Block)"]

# 1. SETUP THE CSV FILE (Now with "Sensor_ID" column)
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, 'w', newline='') as f:
        writer = csv.writer(f)
        # We added 'sensor_id' column
        writer.writerow(["timestamp", "sensor_id", "flow_rate", "pressure", "status_flag"])

print("🔌 VIRTUAL HARDWARE STARTED...")
print(f"📡 Transmitting Multi-Node Data to {DATA_FILE}...")
print("------------------------------------------")

try:
    while True:
        # Pick a random node to report data from
        current_node = random.choice(NODES)
        
        # Normal conditions
        flow = random.uniform(10.0, 15.0) 
        pressure = random.uniform(30.0, 35.0)
        status = "NORMAL"

        # LEAK EVENT (10% chance)
        if random.random() < 0.1: 
            print(f"⚠️  CRITICAL ALERT: RUPTURE DETECTED AT {current_node}!")
            flow = random.uniform(40.0, 60.0)
            pressure = random.uniform(5.0, 10.0)
            status = "LEAK"
            # If leak happens, we stick to this node for a bit to simulate the event
            for _ in range(3):
                timestamp = time.strftime("%H:%M:%S")
                with open(DATA_FILE, 'a', newline='') as f:
                    writer = csv.writer(f)
                    writer.writerow([timestamp, current_node, flow, pressure, status])
                time.sleep(2)
        
        # Normal Write
        timestamp = time.strftime("%H:%M:%S")
        with open(DATA_FILE, 'a', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([timestamp, current_node, flow, pressure, status])

        print(f"[{timestamp}] {current_node} >> Flow: {flow:.2f} | Pressure: {pressure:.2f} | {status}")
        
        time.sleep(1)

except KeyboardInterrupt:
    print("\n🔴 Hardware Disconnected.")