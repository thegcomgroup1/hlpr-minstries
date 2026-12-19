import type { createStripeClient } from "./stripe.ts";
import { planFor, type PlanId } from "./plans.ts";

type StripeClient = ReturnType<typeof createStripeClient>;

const idOf = (value: unknown): string | null =>
  typeof value === "string" ? value : (value as { id?: string } | null)?.id ?? null;

/**
 * Puts the subscription on a schedule: 12 monthly payments at the first-year
 * price, then the lower price from month 13. Safe to call more than once —
 * a subscription that already has both phases is left alone.
 * Returns the date of the price drop (unix seconds).
 */
export async function ensurePriceDropSchedule(
  stripe: StripeClient,
  subscriptionId: string,
  planId: PlanId,
  legacy: boolean,
): Promise<{ scheduleId: string; dropAt: number }> {
  const plan = planFor(planId, legacy);
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  let scheduleId = idOf(subscription.schedule);
  if (!scheduleId) {
    try {
      scheduleId = (await stripe.subscriptionSchedules.create({ from_subscription: subscriptionId })).id;
    } catch (err) {
      // Another request may have created it a moment ago.
      scheduleId = idOf((await stripe.subscriptions.retrieve(subscriptionId)).schedule);
      if (!scheduleId) throw err;
    }
  }
  const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
  if (schedule.phases.length >= 2) {
    return { scheduleId, dropAt: schedule.phases[0].end_date };
  }

  const later = await stripe.prices.list({ lookup_keys: [plan.laterPriceId] });
  if (!later.data.length) throw new Error(`Price not found: ${plan.laterPriceId}`);
  if (later.data[0].unit_amount !== plan.later * 100) {
    throw new Error(`Price ${plan.laterPriceId} is ${later.data[0].unit_amount}, expected ${plan.later * 100}`);
  }

  const first = schedule.phases[0];
  const firstPriceId = idOf(first.items[0].price)!;
  // Twelve monthly payments: the 13th falls one year after the first.
  const drop = new Date(first.start_date * 1000);
  drop.setUTCFullYear(drop.getUTCFullYear() + 1);
  const dropAt = Math.floor(drop.getTime() / 1000);

  await stripe.subscriptionSchedules.update(scheduleId, {
    end_behavior: "release", // after the drop, the subscription simply continues at the lower price
    phases: [
      { items: [{ price: firstPriceId, quantity: 1 }], start_date: first.start_date, end_date: dropAt },
      { items: [{ price: later.data[0].id, quantity: 1 }] },
    ],
    metadata: { plan: planId, month13_price_id: plan.laterPriceId },
  });
  return { scheduleId, dropAt };
}
