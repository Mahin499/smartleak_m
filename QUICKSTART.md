# Smart Leak - Quick Start Guide

## 🎯 What Was Done

### ✅ 1. Fixed All Errors
- No compilation errors
- All imports working correctly
- TypeScript types properly defined

### ✅ 2. Database Checked & Configured
- Supabase tables created and ready
- Row-Level Security (RLS) policies optimized
- Demo data will auto-populate on first run
- Connection verified with `.env` configuration

### ✅ 3. User Authentication Active
**Demo Accounts Available:**
| Username | Password   | Role       | Permissions           |
|----------|-----------|------------|----------------------|
| admin    | admin123  | Admin      | Full system control   |
| tech     | tech123   | Technician | Monitor & control     |
| viewer   | viewer123 | Viewer     | View-only access      |

After login, users are authenticated via:
- SHA-256 password hashing
- Session token management
- Role-based access control

### ✅ 4. AI Models Fully Implemented

#### 🔍 **Anomaly Detection**
Detects unusual readings across all parameters:
- Pressure spikes/drops
- Flow rate anomalies
- Water quality issues
- Temperature variations

#### 💧 **Leak Detection**
Predicts leak probability using:
- Sustained flow analysis
- Pressure-flow correlation
- Velocity stress indicators
- Water quality biofilm detection
- **Output**: Risk level + Recommended action

#### 🔧 **Predictive Maintenance**
Forecasts maintenance needs based on:
- Pressure stability
- Flow consistency
- Turbidity trends
- Corrosion indicators (TDS)
- Sensor calibration drift

#### 💧 **Water Quality Prediction**
Comprehensive quality scoring:
- pH analysis
- Turbidity assessment
- TDS (mineral) content
- Temperature safety
- Trend direction (improving/stable/degrading)

---

## 🚀 To Run the Application

### Prerequisites
```bash
# You need:
- Node.js v16 or higher
- npm or yarn
```

### Steps

1. **Navigate to project folder:**
```bash
cd "c:\Users\mahin\OneDrive\Desktop\smartleak_m\project-bolt-sb1-jtsyq2ss\project"
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

4. **Open in browser:**
```
http://localhost:5173
```

5. **Login with demo account:**
```
Username: admin
Password: admin123
```

---

## 📊 What You'll See

### Dashboard
- **System Status**: Real-time connection indicator
- **Key Metrics**: Water consumption, flow rate, pressure, alerts
- **AI Insights**: Top recommendations from algorithms
- **Sensor Overview**: Quick status of all monitoring points

### Sensors Page
- **Smart Cards**: Click to expand for AI analysis
- **Quick Stats**: Latest readings at a glance
- **Leak Risk**: AI-calculated probability with recommendations
- **Maintenance**: Predicted maintenance needs
- **Valve Control**: Manual control interface (admin/tech only)

### Alerts Page
- **Active Alerts**: Real-time event notifications
- **Severity Levels**: Critical, Warning, Info
- **Action Buttons**: Acknowledge and resolve alerts
- **History**: Resolved alerts for reference

### Settings Page
- **Configurable Thresholds**: Set your custom limits
- **Water Quality Limits**: pH, turbidity, TDS boundaries
- **Persistent Storage**: Settings saved automatically

---

## 🤖 How AI Helps You

### Real-Time Threats
- ⚠️ **Anomaly Detection**: Catches unusual readings immediately
- 🚨 **Leak Prediction**: Warns of potential leaks before they happen
- 🔒 **Recommendation**: Tells you exactly what to do

### Preventive Maintenance
- 📅 **Schedule**: Predicts maintenance days in advance
- 🔍 **Specific Tasks**: Lists exact maintenance items needed
- 📈 **Urgency Levels**: Critical → Urgent → Scheduled → Normal

### Water Quality
- ✅ **Quality Score**: 0-100% rating
- 📊 **Status**: Unsafe → Caution → Acceptable → Good → Excellent
- 📉 **Trends**: See if quality is improving or degrading

---

## 🔧 AI Algorithm Details

### Anomaly Detection
**How it works:**
1. Compares current reading to historical average
2. Calculates how far it deviates (Z-score)
3. Checks against safe thresholds
4. Returns: Score + Severity + Confidence

**Example:** If flow is 150 L/min when normal is 70, it flags as anomaly

### Leak Detection
**How it works:**
1. Analyzes 5-10 recent readings
2. Checks for sustained high flow
3. Correlates pressure drop with high flow
4. Analyzes water quality for corrosion
5. Calculates leak probability: 0-100%

**Output Format:**
- `Probability`: 75% (how likely a leak exists)
- `Risk Level`: HIGH (critical/high/medium/low)
- `Recommendation`: "Schedule inspection within 24 hours"

### Water Quality
**Scoring:**
- `pH`: Safe if 6.5-8.5 (30 points)
- `Turbidity`: Safe if <5 NTU (25 points)
- `TDS`: Safe if <500 mg/L (25 points)
- `Temperature`: Safe if 5-35°C (20 points)

---

## 📱 Interface Features

### Dashboard
```
┌─────────────────────────────┐
│ 🔴 System Status: Connected │
│ Sensors: 5 | Alerts: 2      │
└─────────────────────────────┘
┌──────┬──────┬──────┬──────┐
│ Cons │ Flow │Press │Alerts│
│ 85L  │ 72   │ 52   │ 3    │
└──────┴──────┴──────┴──────┘
┌─────────────────────────────┐
│ 🤖 AI INSIGHTS             │
│ • Tech Wing: Leak risk 45%  │
│ • Main valve: Service soon  │
│ • North wing: Quality OK    │
└─────────────────────────────┘
```

### Sensors (Expanded)
```
┌─────────────────────────────┐
│ Main Building Inlet          │
│ Status: NORMAL              │
│ Flow: 72.5 L/min Pressure: 52 psi
│                              │
│ 🚨 Leak Risk: 45% (HIGH)    │
│ → Schedule inspection today  │
│                              │
│ 🔧 Maintenance: URGENT      │
│ • Replace filter             │
│ • Calibrate pressure sensor  │
│                              │
│ 💧 Water Quality: 78%       │
│ pH: 7.2 | Temp: 22°C        │
└─────────────────────────────┘
```

---

## 🎓 Key Concepts

### Readings
Raw sensor data collected every 10 seconds:
- Flow rate (L/min)
- Pressure (psi)
- Velocity (m/s)
- pH level
- Turbidity (NTU)
- TDS (mg/L)
- Temperature (°C)

### Anomalies
Unusual readings that deviate from normal patterns.
The system auto-detects and creates alerts.

### Leak Risk
Probability (0-100%) that a leak exists based on:
- Flow rate pattern
- Pressure-flow relationship
- Water quality
- Historical baseline

### Maintenance
Predicted service needs based on degradation patterns.
System recommends specific tasks 7-30 days in advance.

---

## 🐛 Troubleshooting

**No data showing?**
- Wait 10-15 seconds for first reading
- Check browser console for errors
- Verify Supabase credentials in `.env`

**Login fails?**
- Use demo account: admin / admin123
- Check network connection
- Verify Supabase is accessible

**Sensors not responding?**
- Refresh page (F5)
- Check browser DevTools > Network
- Verify Supabase connection

**AI insights not showing?**
- Need at least 3 historical readings
- Refresh Dashboard
- Check if sensors have data

---

## 📞 System Information

**Framework**: React 18 + TypeScript
**Database**: Supabase (PostgreSQL)
**UI Framework**: Tailwind CSS
**Icons**: Lucide React
**Build Tool**: Vite
**Real-time**: Supabase Realtime subscriptions

---

## 🎉 You're All Set!

Your AI-powered water monitoring system is ready to:
1. ✅ Detect anomalies in real-time
2. ✅ Predict leaks before they happen
3. ✅ Recommend preventive maintenance
4. ✅ Monitor water quality continuously
5. ✅ Provide actionable insights

**Start the app and login with:**
```
admin / admin123
```

Enjoy intelligent water monitoring! 💧🤖

