// lib/calling/scheduler/index.js
// Schedules a future call via POST /api/calls/schedule.
import { scheduleCall } from '@/lib/calling/index'

export async function scheduleFollowup(payload) {
  return scheduleCall(payload)
}

export default { scheduleFollowup }
