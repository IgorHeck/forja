# Polar integration recipes

Read when: writing the checkout, webhook, portal or entitlement code, or the test and go-live checklists. These recipes were paraphrased from the Polar agent toolkit (MIT) and checked against docs.polar.sh at the time of writing. Before using any call, confirm the method names and fields in the installed SDK's types and in the API reference; the API version in the import path (`2026-10` in the toolkit read for this skill) may have moved on. Keep the version the project already uses.

## 1. Environment and client (server-only module)

Environment variables: `POLAR_ACCESS_TOKEN` (organization access token, server only), `POLAR_WEBHOOK_SECRET`, `POLAR_ENVIRONMENT` (`sandbox` in development and staging; `production` or unset in production), `APP_URL`.

```ts
// src/server/polar.ts  (never import this from client code)
import { createPolar, type Environment } from "@polar-sh/sdk/2026-10"; // keep the version the project already uses

const accessToken = process.env.POLAR_ACCESS_TOKEN;
if (!accessToken) throw new Error("POLAR_ACCESS_TOKEN is required");

export const polar = createPolar({
  accessToken,
  environment: (process.env.POLAR_ENVIRONMENT as Environment | undefined) ?? "production",
});
```

Conventions: methods are camelCase (`polar.checkouts.create`), fields are snake_case, lists are consumed with `for await` over the `iter*` methods. Node.js 22+ for SDK 1.0 and later.

## 2. Plan map (per environment)

```ts
// src/server/billing/plans.ts
// Product IDs differ between sandbox and production. Never hard-code them in components.
export const PLAN_PRODUCTS = {
  pro_monthly: process.env.POLAR_PRODUCT_PRO_MONTHLY!,
  pro_yearly: process.env.POLAR_PRODUCT_PRO_YEARLY!,
} as const;
```

## 3. Checkout endpoint

Creates a session on the server and redirects. Take the user from the authenticated session, never from the query.

```ts
// app/api/checkout/route.ts (Next.js App Router example; adapt to the framework)
import { polar } from "@/server/polar";
import { PLAN_PRODUCTS } from "@/server/billing/plans";
import { getSessionUser } from "@/server/auth"; // your auth helper

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const plan = new URL(request.url).searchParams.get("plan") as keyof typeof PLAN_PRODUCTS | null;
  if (!plan || !(plan in PLAN_PRODUCTS)) return Response.json({ error: "Unknown plan" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(); // configure your proxy to set this safely

  const checkout = await polar.checkouts.create({
    products: [PLAN_PRODUCTS[plan]],
    external_customer_id: user.id,
    customer_email: user.email,
    customer_ip_address: ip,
    success_url: `${process.env.APP_URL}/billing/success?checkout_id={CHECKOUT_ID}`,
    metadata: { internal_user_id: user.id },
  });
  return Response.redirect(checkout.url, 302);
}
```

The success page says "payment received, activating your plan" and polls your own API for the entitlement. It does not unlock anything by itself.

## 4. Customer portal endpoint

```ts
export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const session = await polar.customerSessions.create({
    external_customer_id: user.id,
    return_url: `${process.env.APP_URL}/billing`,
  });
  return Response.redirect(session.customer_portal_url, 302);
}
```

## 5. Webhook tables (Prisma example)

```prisma
model BillingEvent {
  webhookId  String   @id @map("webhook_id")      // webhook-id header: unique per event, reused on retries
  type       String
  receivedAt DateTime @default(now()) @map("received_at") @db.Timestamptz
  processedAt DateTime? @map("processed_at") @db.Timestamptz
  @@map("billing_events")
}

model Subscription {
  id               String   @id                    // Polar subscription id
  userId           String   @map("user_id")
  productId        String   @map("product_id")
  status           String                          // mirror of Polar status
  currentPeriodEnd DateTime? @map("current_period_end") @db.Timestamptz
  updatedFromEventAt DateTime @map("updated_from_event_at") @db.Timestamptz // ignore older events
  @@index([userId])
  @@map("subscriptions")
}
```

## 6. Webhook endpoint

```ts
// app/api/polar/webhook/route.ts
import { webhooks } from "@polar-sh/sdk/2026-10"; // same version as the endpoint's API version
import { enqueue } from "@/server/jobs";
import { db } from "@/server/db";

const secret = process.env.POLAR_WEBHOOK_SECRET;
if (!secret) throw new Error("POLAR_WEBHOOK_SECRET is required");

export async function POST(request: Request) {
  const body = await request.text();                 // raw body, never request.json() first
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event: webhooks.WebhookPayload;
  try {
    event = await webhooks.validateEvent(body, headers, secret);
  } catch (error) {
    if (error instanceof webhooks.PolarWebhookVerificationError) return Response.json({ received: false }, { status: 403 });
    if (error instanceof webhooks.PolarWebhookUnknownTypeError) return Response.json({ received: true }, { status: 202 });
    if (error instanceof webhooks.PolarWebhookError) return Response.json({ received: false }, { status: 400 });
    throw error;
  }

  // Idempotency: the insert fails on a repeated webhook-id.
  try {
    await db.billingEvent.create({ data: { webhookId: headers["webhook-id"], type: event.type } });
  } catch {
    return Response.json({ received: true, duplicate: true }, { status: 202 });
  }

  await enqueue("polar-event", { webhookId: headers["webhook-id"], payload: body }); // slow work happens in the job
  return Response.json({ received: true }, { status: 202 });
}
```

If persisting the event but failing to enqueue is possible, do both in one transaction or let the job runner pick up unprocessed `billing_events` rows.

## 7. Event job (access rules)

```ts
// Runs in the worker. Apply only if the event is newer than what the mirror already has.
switch (event.type) {
  case "subscription.created":
  case "subscription.active":
  case "subscription.resumed":
  case "subscription.updated":
    // upsert the mirror: status, product, current period end; entitlement follows status active/trialing
    break;
  case "subscription.revoked":
  case "subscription.paused":
    // entitlement off
    break;
  case "subscription.canceled":
    // keep access until current_period_end; record the cancellation date, show it in the UI
    break;
  case "subscription.past_due":
    // keep access; notify the customer to update the payment method
    break;
  case "order.paid":
    // one-time purchases: grant; subscription renewals: record the payment
    break;
  case "order.refunded":
    // apply the written refund policy
    break;
  case "customer.state_changed":
    // reconcile: active subscriptions and granted benefits are in the payload
    break;
}
```

Check each event name against the events page before using it; subscribe the endpoint only to events you handle.

## 8. Entitlement check (server-side)

```ts
export async function hasPlan(userId: string, minPlan: "pro") {
  const sub = await db.subscription.findFirst({ where: { userId, status: { in: ["active", "trialing"] } } });
  return Boolean(sub); // map productId to plan features in one place
}
```

Enforce in the API layer and in server components; hide UI in the client for convenience only.

## 9. Local development and tests

- Install the Polar CLI (`npm install -g @polar-sh/cli`), sign in to the sandbox (`polar auth login --sandbox`, which opens a browser, so the user runs it) and forward events: `polar webhook listen 3000/api/polar/webhook`. `polar webhook listen --print-secret` prints the local signing secret for `POLAR_WEBHOOK_SECRET`; do not echo it to the chat. `polar webhook trigger order.paid` sends a test event. Confirm flags with `polar webhook --help`.
- Handler tests: sign fixtures with a test secret using the SDK's or Standard Webhooks' signing helper; test valid, invalid signature, stale timestamp, unknown type, duplicate delivery, out-of-order events.
- Sandbox purchase tests with Stripe test cards: success `4242 4242 4242 4242`, decline `4000 0000 0000 0002`, insufficient funds `4000 0000 0000 9995`, 3D Secure `4000 0027 6000 3184`; any future expiry and any CVC. Customer e-mails must be on a real domain that can receive mail.

## 10. Test checklist before going live

- [ ] Checkout completes; the webhook arrives; entitlement turns on.
- [ ] Decline and 3D Secure paths behave.
- [ ] Duplicate and out-of-order webhooks leave the mirror correct.
- [ ] Cancel at period end keeps access until the end date, then revokes.
- [ ] Immediate revoke removes access.
- [ ] Failed renewal moves to past due, then recovers or becomes unpaid, with customer messages.
- [ ] Refund path follows the written policy.
- [ ] Customer portal opens only for the signed-in user's customer.
- [ ] Bad signature is rejected with 403.
- [ ] Logs contain no tokens, secrets or card data.

## 11. Go-live checklist (every item needs the user's confirmation before it changes production)

1. Payout country and acceptable-use fit confirmed with Polar (see the Brazil boundary).
2. Account review checklist complete: product and checkout set up, owner identity verified, payout account, product description, reachable website, verified support e-mail; wait for approval.
3. Production catalog created (dashboard, API or published billing config) from the approved pricing table.
4. Production access token with minimal scopes stored in the secret manager; `POLAR_ENVIRONMENT` set for production.
5. Production webhook endpoint created with the right API version and event list; secret stored; endpoint reachable without redirects.
6. Plan-to-product map updated for production IDs.
7. Terms, privacy and refund policy published; support e-mail monitored (replies within 48 hours).
8. Alerts on webhook failures, disabled endpoint and chargebacks; runbook written (`documentar`).
9. First real purchase made by the user and verified end to end; refunded if it was a test.
10. Rollback: how to take products off sale or disable the checkout route quickly (feature flag).
