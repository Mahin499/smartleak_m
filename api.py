from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json

# Initialize the API
app = FastAPI(title="SmartLeak API", version="1.0")

# --- CORS SETUP ---
# This allows your HTML website (Frontend) to talk to this Python Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all connections (Good for Hackathons)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = 'sensor_data.csv'

# --- ENDPOINT 1: ROOT ---
@app.get("/")
def read_root():
    return {"message": "SmartLeak API is Online", "status": "Active"}

# --- ENDPOINT 2: GET LIVE DATA ---
@app.get("/api/status")
def get_sensor_status():
    try:
        # Read the same file your Dashboard uses
        df = pd.read_csv(DATA_FILE)
        
        if df.empty:
            return {"error": "No data available"}
            
        # Get the latest reading
        latest = df.iloc[-1]
        
        # Return as JSON (The universal language of APIs)
        return {
            "timestamp": latest['timestamp'],
            "flow_rate": float(latest['flow_rate']),
            "pressure": float(latest['pressure']),
            "is_leak": bool(latest['status_flag'] == "LEAK"),
            "location": "Zone A-4"
        }
    except Exception as e:
        return {"error": str(e)}

# --- ENDPOINT 3: LEAK ALERTS ONLY ---
@app.get("/api/alerts")
def get_alerts():
    try:
        df = pd.read_csv(DATA_FILE)
        # Filter only rows where status is LEAK
        leaks = df[df['status_flag'] == "LEAK"]
        return {"total_leaks_today": len(leaks), "recent_alerts": leaks.tail(5).to_dict(orient="records")}
    except:
        return {"message": "Could not read alert history"}