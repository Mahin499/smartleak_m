import streamlit as st
import pandas as pd
import time
import numpy as np
import plotly.graph_objects as go
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LinearRegression

# --- PAGE CONFIG ---
st.set_page_config(page_title="SmartLeak AI Dashboard", page_icon="💧", layout="wide")

# --- SIDEBAR CONFIG ---
st.sidebar.title("💧 SmartLeak AI")
st.sidebar.markdown("**Status:** System Online")
st.sidebar.markdown("**AI Model:** Isolation Forest (v2.1)")
page = st.sidebar.radio("Navigate", ["Dashboard", "Live Map", "AI Chatbot"])

# --- 1. DATA INGESTION ---
DATA_FILE = 'sensor_data.csv'

def load_live_data():
    try:
        # Read the CSV
        df = pd.read_csv(DATA_FILE)
        return df.tail(100)
    except FileNotFoundError:
        # Fallback with correct columns including "sensor_id"
        return pd.DataFrame(columns=["timestamp", "sensor_id", "flow_rate", "pressure", "status_flag"])

# --- 2. AI IMPLEMENTATION ---
def run_ai_analysis(df):
    if len(df) < 10: 
        df['ai_score'] = 1 
        return df
    
    model = IsolationForest(contamination=0.1, random_state=42)
    features = df[['flow_rate', 'pressure']]
    df['ai_score'] = model.fit_predict(features)
    return df

def predict_future(df):
    if len(df) < 10: return None, None
    X = np.array(range(len(df))).reshape(-1, 1)
    y = df['flow_rate'].values
    forecaster = LinearRegression()
    forecaster.fit(X, y)
    future_X = np.array(range(len(df), len(df) + 10)).reshape(-1, 1)
    future_pred = forecaster.predict(future_X)
    return future_X.flatten(), future_pred

# --- 3. DASHBOARD PAGE ---
if page == "Dashboard":
    st.title("🛡️ Live AI Leak Detection")
    placeholder = st.empty()

    while True:
        df = load_live_data()
        
        if not df.empty:
            df = run_ai_analysis(df)
            latest = df.iloc[-1]
            is_leak = latest['status_flag'] == "LEAK" or latest['ai_score'] == -1
            
            with placeholder.container():
                # --- KPI METRICS ---
                k1, k2, k3, k4 = st.columns(4)
                
                k1.metric("Live Flow Rate", f"{latest['flow_rate']:.2f} L/min", delta="-High" if is_leak else "Normal", delta_color="inverse")
                k2.metric("Pipe Pressure", f"{latest['pressure']:.2f} PSI", delta="-Low" if is_leak else "Stable", delta_color="inverse")
                
                # LOCATION INDICATOR
                active_node = latest.get('sensor_id', 'Unknown')
                if is_leak:
                    k3.metric("⚠️ LEAK LOCATION", active_node, delta="CRITICAL", delta_color="inverse")
                    st.error(f"🚨 ACTION REQUIRED: Maintenance Crew dispatched to {active_node}")
                else:
                    k3.metric("Active Node", active_node, delta="Scanning...", delta_color="off")
                
                if is_leak: k4.error("AI: ANOMALY")
                else: k4.success("AI: SECURE")

                # --- GRAPHS ---
                col1, col2 = st.columns([2, 1])
                
                with col1:
                    fig = go.Figure()
                    fig.add_trace(go.Scatter(y=df['flow_rate'], x=df['timestamp'], mode='lines', name='Flow Rate', line=dict(color='#0ea5e9')))
                    fig.add_trace(go.Scatter(y=df['pressure'], x=df['timestamp'], mode='lines', name='Pressure', line=dict(color='#64748b')))
                    
                    if is_leak:
                         fig.add_trace(go.Scatter(x=[latest['timestamp']], y=[latest['flow_rate']], mode='markers', name='Leak Event', marker=dict(color='red', size=15)))

                    fig.update_layout(title="Real-Time Sensor Data", height=350)
                    st.plotly_chart(fig, use_container_width=True)

                    # FORECASTING
                    future_steps, future_values = predict_future(df)
                    if future_values is not None:
                        st.markdown("### 🔮 AI Demand Forecast")
                        fig_forecast = go.Figure()
                        fig_forecast.add_trace(go.Scatter(y=df['flow_rate'], x=list(range(len(df))), name='Past', line=dict(color='#0ea5e9')))
                        fig_forecast.add_trace(go.Scatter(y=future_values, x=future_steps, name='Prediction', line=dict(color='#f59e0b', dash='dot')))
                        fig_forecast.update_layout(height=300)
                        st.plotly_chart(fig_forecast, use_container_width=True)

                with col2:
                    fig2 = go.Figure()
                    normal = df[df['ai_score'] == 1]
                    anomalies = df[df['ai_score'] == -1]
                    fig2.add_trace(go.Scatter(x=normal['flow_rate'], y=normal['pressure'], mode='markers', name='Normal', marker=dict(color='green')))
                    fig2.add_trace(go.Scatter(x=anomalies['flow_rate'], y=anomalies['pressure'], mode='markers', name='Anomaly', marker=dict(color='red', size=10)))
                    fig2.update_layout(title="AI Cluster Analysis", height=350)
                    st.plotly_chart(fig2, use_container_width=True)

        time.sleep(1)

# --- OTHER PAGES ---
elif page == "Live Map":
    st.title("🌍 Grid Geolocation")
    st.map(pd.DataFrame({'lat': [10.132], 'lon': [76.388]}))
    st.info("🔵 Sensor Grid Active.")

elif page == "AI Chatbot":
    st.title("🤖 SmartLeak Assistant")
    st.write("System operational.")