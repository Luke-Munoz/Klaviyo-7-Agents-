import { db, doc, getDoc, setDoc, collection, addDoc } from './lib/firestore';
import 'dotenv/config';

// Pre-defined compliance and health thresholds (System Spec Section 1 & 2)
const CRITICAL_BOUNCE_RATE = 0.10; // Bounces > 10% is High Priority deliverability alert
const AOV_DROP_THRESHOLD = 0.20; // 20% drop in AOV is a trigger event

interface SystemMetrics {
  bounce_rate: number;
  aov: number;
  timestamp: string;
}

// Simulated data fetching (mocks live Shopify/Klaviyo API connections)
async function fetchCurrentMetrics(simulateSpike = false): Promise<SystemMetrics> {
  if (simulateSpike) {
    console.log("⚠️ Simulating metric anomaly trigger conditions...");
    return {
      bounce_rate: 0.125, // 12.5% > 10% threshold (triggers immediate high priority audit)
      aov: 98,            // Drop in order value (normal is $135)
      timestamp: new Date().toISOString()
    };
  }
  
  // Normal baseline
  return {
    bounce_rate: 0.024, // 2.4% bounce rate (healthy)
    aov: 135,
    timestamp: new Date().toISOString()
  };
}

async function runPollingScout(simulateSpike = false) {
  console.log(`\n🔍 [Polling Scout] Metric check active. Timestamp: ${new Date().toISOString()}`);
  
  try {
    // 1. Fetch current live system stats
    const current = await fetchCurrentMetrics(simulateSpike);
    console.log(`Current Metrics -> Bounce Rate: ${(current.bounce_rate * 100).toFixed(1)}% | AOV: $${current.aov}`);
    
    // 2. Fetch the "Last Good State" document from Firestore (System Spec 2.1)
    const baselineDocRef = doc(db, "metrics_history", "last_good_state");
    const docSnap = await getDoc(baselineDocRef);
    
    let baseline: SystemMetrics;
    
    if (docSnap.exists()) {
      baseline = docSnap.data() as SystemMetrics;
      console.log(`Baseline Good State -> Bounce Rate: ${(baseline.bounce_rate * 100).toFixed(1)}% | AOV: $${baseline.aov}`);
    } else {
      console.log("No previous baseline state found. Initializing current healthy metrics as baseline...");
      const initialBaseline: SystemMetrics = {
        bounce_rate: 0.02,
        aov: 135,
        timestamp: new Date().toISOString()
      };
      await setDoc(baselineDocRef, initialBaseline);
      baseline = initialBaseline;
    }
    
    // 3. Threshold Analysis
    let anomalyDetected = false;
    let warningMsg = "";
    let priority: "High" | "Medium" | "Low" = "Low";
    
    if (current.bounce_rate > CRITICAL_BOUNCE_RATE) {
      anomalyDetected = true;
      priority = "High"; // Bounce rates crossing 10% represents a severe deliverability danger (System Spec rule 8)
      warningMsg = `CRITICAL DELIVERABILITY ALERT: Email Bounce Rate has spiked to ${(current.bounce_rate * 100).toFixed(1)}% (Threshold: ${(CRITICAL_BOUNCE_RATE * 100).toFixed(1)}%). Live carrier sender reputation is at extreme risk. Immediate auditing required.`;
    }
    
    const aovRatio = current.aov / baseline.aov;
    if (aovRatio < (1 - AOV_DROP_THRESHOLD)) {
      anomalyDetected = true;
      if (priority !== "High") priority = "Medium";
      warningMsg += `${warningMsg ? ' | ' : ''}REVENUE YIELD WARNING: Average Order Value has dropped to $${current.aov} (Baseline: $${baseline.aov}, drop of ${((1 - aovRatio) * 100).toFixed(1)}%). Requires strategic cohort lifecycle branching analysis.`;
    }
    
    // 4. Dispatch alert to local Firestore emulator "Sticky Note" queue
    if (anomalyDetected) {
      console.log(`🚨 Anomaly detected! Dispatching 'Sticky Note' to task_queue with ${priority} Priority...`);
      
      const taskQueueRef = collection(db, "task_queue");
      const docRef = await addDoc(taskQueueRef, {
        source: "Metric Polling Scout",
        warning_type: current.bounce_rate > CRITICAL_BOUNCE_RATE ? "Deliverability Spike" : "AOV Drop Warning",
        description: warningMsg,
        metrics: {
          bounce_rate: current.bounce_rate,
          aov: current.aov
        },
        priority,
        status: "pending",
        created_at: new Date().toISOString()
      });
      
      console.log(`🎯 Sticky Note successfully posted to wall! Doc ID: ${docRef.id}`);
    } else {
      console.log("✅ All metrics are healthy. No anomalies detected.");
    }
    
  } catch (error: any) {
    console.error("❌ Polling Scout execution error:", error.message);
  }
}

// Expose standard loop scheduler (runs every 2 hours) or command trigger
const args = process.argv.slice(2);
const simulate = args.includes("--sim") || args.includes("-s");
const runOnce = args.includes("--once") || args.includes("-o");

if (runOnce || simulate) {
  runPollingScout(simulate);
} else {
  // Start 2-hour scheduler loop
  console.log("⏰ Polling Scout scheduler initialized. Monitoring metrics every 2 hours...");
  runPollingScout(false); // Initial run
  setInterval(() => {
    runPollingScout(false);
  }, 2 * 60 * 60 * 1000); 
}
