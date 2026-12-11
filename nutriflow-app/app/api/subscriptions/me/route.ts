import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';
import { getCurrentUser } from '@/lib/auth-mysql';

const PLAN_PRICES: Record<string, number> = {
  free: 0,
  premium: 9.99,
  pro: 19.99,
};

// GET - Get user's subscription details and payment history
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    // Get active subscription (table columns: tier, not plan)
    const [subRows] = await query(`
      SELECT id, tier as plan, status,
        stripe_subscription_id,
        to_char((current_period_start) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as currentPeriodStart,
        to_char((current_period_end) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as currentPeriodEnd,
        cancel_at_period_end as cancelAtPeriodEnd,
        to_char((created_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as createdAt
      FROM subscriptions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 1
    `, [user._id]) as any[];

    // Get subscription history (past records)
    const [historyRows] = await query(`
      SELECT id, tier as plan, status,
        to_char((created_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as createdAt,
        to_char((current_period_start) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as periodStart,
        to_char((current_period_end) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as periodEnd,
        cancel_at_period_end as cancelAtPeriodEnd
      FROM subscriptions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `, [user._id]) as any[];

    const subscription = subRows && subRows.length > 0 ? subRows[0] : null;

    // Add price info to subscription
    if (subscription) {
      subscription.amount = PLAN_PRICES[subscription.plan] || 0;
    }

    // Add price info to history
    const history = (historyRows || []).map((h: any) => ({
      ...h,
      amount: PLAN_PRICES[h.plan] || 0,
    }));

    return NextResponse.json({
      subscription,
      history,
      currentPlan: user.subscriptionPlan,
    });
  } catch (error: any) {
    console.error('[SUBSCRIPTIONS] Error:', error.message);
    return NextResponse.json(
      { error: 'Error obteniendo suscripción: ' + error.message },
      { status: 500 }
    );
  }
}
