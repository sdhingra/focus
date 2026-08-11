import { runReminderSweep } from "./send-reminders";

async function tick() {
  try {
    const sent = await runReminderSweep();
    if (sent > 0) console.log(`[worker] sent ${sent} reminder email(s)`);
  } catch (err) {
    console.error("[worker] sweep failed", err);
  }
}

console.log("[worker] reminder worker started, checking every 60s");
tick();
setInterval(tick, 60_000);
