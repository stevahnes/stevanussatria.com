<script setup lang="ts">
defineProps<{
  variant: "checkout" | "funnel" | "architecture";
}>();

const oldMethods = ["PayPal", "Klarna", "Credit card", "Apple Pay", "TWINT", "Wero"];
const newMethods = ["Touch 'n Go", "Atome", "GrabPay", "FPX", "DuitNow", "ShopeePay", "Boost"];
const funnelSteps = ["Browse", "Cart", "Checkout", "Payment", "Paid"];
</script>

<template>
  <figure
    v-if="variant === 'checkout'"
    class="cs-visual"
    role="img"
    aria-label="Recreated checkout payment sections. Old app: local methods sit behind Additional payment methods and selecting it redirects the shopper away to complete the purchase. New app: More payment options expands inline inside checkout, listing Touch 'n Go, Atome, GrabPay, FPX, DuitNow, ShopeePay and Boost for selection before confirmation."
  >
    <div class="cs-panels">
      <section class="cs-panel" aria-hidden="true">
        <header class="cs-panel-head">
          <span class="cs-tag cs-tag-old">Old app</span>
          <span class="cs-panel-sub">Switzerland, CHF</span>
        </header>
        <ul class="cs-rows">
          <li v-for="method in oldMethods" :key="method" class="cs-row">
            <span class="cs-radio" />
            <span>{{ method }}</span>
          </li>
          <li class="cs-row cs-row-selected">
            <span class="cs-radio cs-radio-on" />
            <span>Additional payment methods</span>
            <span class="cs-chip">+5</span>
          </li>
        </ul>
        <p class="cs-note cs-note-exit">
          You will be redirected to Additional payment methods to complete your purchase.
        </p>
      </section>
      <section class="cs-panel" aria-hidden="true">
        <header class="cs-panel-head">
          <span class="cs-tag cs-tag-new">New app</span>
          <span class="cs-panel-sub">Malaysia, MYR</span>
        </header>
        <ul class="cs-rows">
          <li class="cs-row">
            <span class="cs-radio" />
            <span>Credit card</span>
          </li>
          <li class="cs-row">
            <span class="cs-radio" />
            <span>Apple Pay</span>
          </li>
          <li class="cs-row cs-row-selected">
            <span class="cs-radio cs-radio-on" />
            <span>More payment options</span>
            <span class="cs-chip">+31</span>
          </li>
        </ul>
        <div class="cs-inline">
          <p class="cs-inline-title">Select payment method</p>
          <ul class="cs-inline-rows">
            <li
              v-for="(method, index) in newMethods"
              :key="method"
              class="cs-inline-row"
              :class="{ 'cs-inline-row-on': index === 0 }"
            >
              {{ method }}
            </li>
          </ul>
          <p class="cs-note">You will be redirected to complete your payment upon confirmation.</p>
        </div>
      </section>
    </div>
    <figcaption>
      The decision in one glance: the old app sent shoppers away to choose a local method. The new
      app lets them choose inside checkout. Recreated from live store checkouts on 16 December 2026.
    </figcaption>
  </figure>

  <figure
    v-else-if="variant === 'funnel'"
    class="cs-visual"
    role="img"
    aria-label="Qualitative checkout funnel: browse, cart, checkout, payment, paid. A redirect at the payment step is an exit where shoppers can drop off. Keeping local methods inside native checkout removes that exit. Illustrative only, with no conversion data."
  >
    <div class="cs-funnel" aria-hidden="true">
      <div
        v-for="(step, index) in funnelSteps"
        :key="step"
        class="cs-funnel-step"
        :style="{ width: `${100 - index * 13}%` }"
        :class="{ 'cs-funnel-payment': step === 'Payment' }"
      >
        <span>{{ step }}</span>
        <span v-if="step === 'Payment'" class="cs-funnel-exit">
          redirect exit: one more click, one more chance to leave
        </span>
      </div>
    </div>
    <figcaption>
      Every extra step is a place to lose the sale. The redirect sat at the worst possible point:
      after the shopper had already decided to pay. Illustrative funnel, no conversion claim
      attached.
    </figcaption>
  </figure>

  <figure
    v-else
    class="cs-visual"
    role="img"
    aria-label="Architecture comparison. Chosen: one native app carrying 80 plus local payment methods. Rejected: 80 plus standalone apps, one per payment method including the tail end, each needing review, updates, security work and support. Recent expiring-token enforcement already required migrating 9 apps."
  >
    <div class="cs-panels" aria-hidden="true">
      <section class="cs-panel cs-arch-chosen">
        <header class="cs-panel-head">
          <span class="cs-tag cs-tag-new">Chosen</span>
        </header>
        <div class="cs-app-box">One native app</div>
        <p class="cs-arch-arrow">carries</p>
        <div class="cs-methods-box">80+ local payment methods</div>
        <p class="cs-note">One review, one release cycle, one security surface to maintain.</p>
      </section>
      <section class="cs-panel">
        <header class="cs-panel-head">
          <span class="cs-tag cs-tag-old">Rejected</span>
        </header>
        <div class="cs-app-grid">
          <span v-for="n in 24" :key="n" class="cs-mini-app" />
          <span class="cs-mini-more">80+</span>
        </div>
        <p class="cs-note">
          A standalone app per method, tail end included. Each one reviewed, updated, secured and
          supported.
        </p>
      </section>
    </div>
    <figcaption>
      The maintenance bill was the argument. Expiring-token enforcement already meant migrating 9
      apps. Imagine 80+ more.
    </figcaption>
  </figure>
</template>

<style scoped>
.cs-visual {
  margin: 1.5rem 0;
}

.cs-visual figcaption {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.cs-panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 640px) {
  .cs-panels {
    grid-template-columns: 1fr;
  }
}

.cs-panel {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
}

.cs-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.cs-tag {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
}

.cs-tag-old {
  color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}

.cs-tag-new {
  color: var(--vp-c-tip-1);
  background: var(--vp-c-tip-soft);
}

.cs-panel-sub {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}

.cs-rows,
.cs-inline-rows {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cs-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 0.9rem;
}

.cs-row + .cs-row {
  border-top: none;
}

.cs-row:first-child {
  border-radius: 8px 8px 0 0;
}

.cs-row:last-child {
  border-radius: 0 0 8px 8px;
}

.cs-row-selected {
  font-weight: 600;
  border-color: var(--vp-c-text-1);
  box-shadow: inset 0 0 0 1px var(--vp-c-text-1);
}

.cs-radio {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid var(--vp-c-text-3);
}

.cs-radio-on {
  border-color: var(--vp-c-text-1);
  background: radial-gradient(circle, var(--vp-c-text-1) 0 4px, transparent 5px);
}

.cs-chip {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  padding: 0.05rem 0.35rem;
}

.cs-note {
  margin: 0.75rem 0 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.cs-note-exit {
  color: var(--vp-c-danger-1);
  font-weight: 500;
}

.cs-inline {
  margin-top: 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.75rem;
  background: var(--vp-c-bg);
}

.cs-inline-title {
  margin: 0 0 0.6rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.cs-inline-row {
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font-size: 0.9rem;
  margin-bottom: 0.45rem;
}

.cs-inline-row-on {
  border-color: var(--vp-c-text-1);
  box-shadow: inset 0 0 0 1px var(--vp-c-text-1);
  font-weight: 600;
}

.cs-funnel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}

.cs-funnel-step {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-weight: 600;
  font-size: 0.95rem;
}

.cs-funnel-payment {
  background: var(--vp-c-danger-soft);
  outline: 1.5px solid var(--vp-c-danger-1);
}

.cs-funnel-exit {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--vp-c-danger-1);
  text-align: right;
}

.cs-app-box,
.cs-methods-box {
  text-align: center;
  font-weight: 600;
  padding: 0.9rem 1rem;
  border-radius: 10px;
  border: 1.5px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
}

.cs-methods-box {
  background: var(--vp-c-brand-soft);
}

.cs-arch-arrow {
  text-align: center;
  margin: 0.4rem 0;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}

.cs-app-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.45rem;
}

.cs-mini-app {
  aspect-ratio: 1.6;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.cs-mini-more {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: var(--vp-c-danger-1);
}
</style>
