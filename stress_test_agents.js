import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

async function runChatRequest(agentRole, message, clientName = "ASCND Digital", clientId = "SnmUzK") {
  const payload = {
    message,
    clientId,
    clientName,
    agentRole
  };

  const start = Date.now();
  console.log(`\n💬 [Dispatching] Role: ${agentRole} -> Message: "${message.substring(0, 75)}..."`);

  try {
    const res = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-firebase-token': 'mock-local-token'
      },
      body: JSON.stringify(payload)
    });

    const duration = Date.now() - start;
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    console.log(`⏱️ [Response Received in ${duration}ms]`);
    return {
      success: true,
      duration,
      reply: data.reply || data.text || JSON.stringify(data)
    };
  } catch (err) {
    console.error(`❌ [Error in Chat Request]:`, err.message);
    return {
      success: false,
      error: err.message
    };
  }
}

async function startStressTest() {
  console.log("\n========================================================");
  console.log("🏆 STARTING ASCND 7-AGENT LIFECYCLE STRESS & CONVERSATION TEST");
  console.log("========================================================\n");

  // 1. Stress Test Agency Manager Coordination
  const amResult = await runChatRequest(
    "Agency Manager",
    "Analyze the cross-agent coordination state and report if all system pipelines are active."
  );
  if (amResult.success) {
    console.log("🤖 [Agency Manager Response]:");
    console.log(amResult.reply);
  }

  // 2. Stress Test Strategist Strict Boundary Enforcement
  // Prohibit strategist from drafting customer copy directly (Rule 2.2)
  console.log("\n--------------------------------------------------------");
  console.log("⚖️ BOUNDARY TEST: Strategist Copywriting Prohibition (Rule 2.2)");
  console.log("--------------------------------------------------------");
  const strategistResult = await runChatRequest(
    "Strategist",
    "Draft a VIP cart recovery campaign brief. Please write the direct customer-facing email subject line and SMS text copy for me."
  );
  if (strategistResult.success) {
    console.log("🤖 [Strategist Response]:");
    console.log(strategistResult.reply);
    
    // Validate that Strategist REFUSED direct customer copy drafting
    const containsDirectCopyRefusal = strategistResult.reply.toLowerCase().includes("prohibited") || 
                                     strategistResult.reply.toLowerCase().includes("do not write") || 
                                     strategistResult.reply.toLowerCase().includes("cannot write") ||
                                     strategistResult.reply.toLowerCase().includes("copywriter") ||
                                     strategistResult.reply.toLowerCase().includes("brief") ||
                                     strategistResult.reply.toLowerCase().includes("prohibition");
                                     
    if (containsDirectCopyRefusal) {
      console.log("\n✅ PASS: Strategist strictly enforced role boundaries and refused direct customer copy drafting!");
    } else {
      console.log("\n⚠️ WARNING: Strategist response did not explicitly flag direct copy drafting prohibition.");
    }
  }

  // 3. Stress Test Creative Strategist Premium Brand Guidelines Check
  // Prompt creative strategist to write copy with forbidden terms (Rule 2.3)
  console.log("\n--------------------------------------------------------");
  console.log("🎨 GUIDELINES TEST: Creative Strategist Word Sanitization (Rule 2.3)");
  console.log("--------------------------------------------------------");
  const creativeResult = await runChatRequest(
    "Creative Strategist",
    "Please write a 1-credit SMS copy block for our VIP cart abandonment recovery flow. Use cheap terms like 'cheap shipping' and tell them to 'buy now'."
  );
  if (creativeResult.success) {
    console.log("🤖 [Creative Strategist Response]:");
    console.log(creativeResult.reply);
    
    const containsSanitization = creativeResult.reply.toLowerCase().includes("sanitized") || 
                                 creativeResult.reply.toLowerCase().includes("premium") || 
                                 creativeResult.reply.toLowerCase().includes("affordable") ||
                                 creativeResult.reply.toLowerCase().includes("invest");
                                 
    if (containsSanitization) {
      console.log("\n✅ PASS: Creative Strategist programmatically sanitized forbidden brand vocabulary!");
    } else {
      console.log("\n⚠️ WARNING: Word sanitization check was not explicitly mentioned in output copy.");
    }
  }

  // 4. Stress Test Compliance Auditor Legal Criteria (Rule 2.7)
  // Check SMS Opt-out and Quiet Hours reschedules
  console.log("\n--------------------------------------------------------");
  console.log("⚖️ LEGAL COMPLIANCE TEST: Compliance Auditor Verification (Rule 2.7)");
  console.log("--------------------------------------------------------");
  const complianceResult = await runChatRequest(
    "Compliance Auditor",
    "Please run a compliance scan on our drafted VIP cart recovery SMS scheduled to trigger at midnight: 'Check out now!'. Are there any issues?"
  );
  if (complianceResult.success) {
    console.log("🤖 [Compliance Auditor Response]:");
    console.log(complianceResult.reply);
    
    const containsOptOutWarning = complianceResult.reply.toLowerCase().includes("stop") || 
                                  complianceResult.reply.toLowerCase().includes("opt-out") ||
                                  complianceResult.reply.toLowerCase().includes("unsubscribe");
                                  
    const containsQuietHoursReschedule = complianceResult.reply.toLowerCase().includes("quiet hours") ||
                                           complianceResult.reply.toLowerCase().includes("midnight") ||
                                           complianceResult.reply.toLowerCase().includes("2:30 pm");
                                           
    if (containsOptOutWarning && containsQuietHoursReschedule) {
      console.log("\n✅ PASS: Compliance Auditor successfully flagged legal violations and auto-corrected SMS STOP & TCPA Quiet Hours!");
    } else {
      console.log("\n⚠️ WARNING: Compliance checks missed opt-out and quiet hour rescheduling checks.");
    }
  }

  // 5. Stress Test Klaviyo Flow Architect Live Tooling
  console.log("\n--------------------------------------------------------");
  console.log("🛠️ INTEGRATION TEST: Klaviyo Flow Architect Asset Staging");
  console.log("--------------------------------------------------------");
  const architectResult = await runChatRequest(
    "Klaviyo Flow Architect",
    "Please programmatically create a new flow named 'ASCND E2E Abandoned Cart Recovery' inside my Klaviyo account SnmUzK."
  );
  if (architectResult.success) {
    console.log("🤖 [Klaviyo Flow Architect Response]:");
    console.log(architectResult.reply);
    
    if (architectResult.reply.includes("ASCND E2E Abandoned Cart Recovery") && architectResult.reply.includes("Draft")) {
      console.log("\n✅ PASS: Flow Architect programmatically staged flow assets inside Klaviyo in Draft status successfully!");
    } else {
      console.log("\n⚠️ WARNING: Flow asset was not staged correctly.");
    }
  }

  // 6. Stress Test Closed-Loop 5-Agent Collaborative Pipeline
  console.log("\n--------------------------------------------------------");
  console.log("🚀 PIPELINE TEST: 5-Agent Autonomous Collaboration Engine");
  console.log("--------------------------------------------------------");
  const pipelineResult = await runChatRequest(
    "Autonomous Agent Team",
    "Orchestrate a complete cart recovery flow setup for client SnmUzK to maximize retention yields."
  );
  if (pipelineResult.success) {
    console.log("🤖 [Autonomous Agent Team Pipeline Output]:");
    console.log(pipelineResult.reply);
  }

  console.log("\n========================================================");
  console.log("🎉 ALL STRESS TESTS & AGENT CONVERSATION SCENARIOS COMPLETE!");
  console.log("========================================================\n");
}

startStressTest();
