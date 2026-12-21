---
title: "Coverage means little if checkout sends shoppers elsewhere"
description: "How Shopify Additional Payments brought local payment methods into native checkout, reaching $2M across 150 merchants in 6 months."
author: "Stevanus Satria"
outline: deep
prev: false
next: false
head:
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:image
      content: https://www.stevanussatria.com/companies/airwallex.webp
  - - meta
    - property: og:image:alt
      content: "Coverage means little if checkout sends shoppers elsewhere"
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - meta
    - name: twitter:image
      content: https://www.stevanussatria.com/companies/airwallex.webp
---

<script setup lang="ts">
import CaseStudyVisuals from "../components/CaseStudyVisuals.vue";
</script>

# Coverage means little if checkout sends shoppers elsewhere

**A local payment method only helps if a shopper can use it without leaving checkout.**

I am a Senior Product Manager at Airwallex, working on payment plugins and integrations. Shopify Additional Payments is the product I would point to first when people ask what that job actually involves. Not because it has the longest feature list. Because the decision underneath it was clean, the trade-offs were real, and merchants could feel the difference at the exact moment they were trying to get paid.

## The moment it became obvious

The capability had been unlocked by our strategic partnerships team before I joined in late 2025. Then it was deprioritised, for reasons I still do not know.

What changed was the sales conversation. It was getting harder to convince clients to use us when shoppers had to redirect away from checkout to pay with alternative payment methods. We could talk about coverage all day. The shopper still had to leave.

<CaseStudyVisuals variant="funnel" />

We prioritised the work just in time for a big APM Monaco deal. They became the flagship premier merchant for Additional Payments. That timing mattered. A flagship merchant turns an abstract checkout improvement into a concrete problem with a name, a deadline, and nowhere to hide.

## Walk the checkout

Before Additional Payments, the choice facing a merchant was awkward. Offer local payment methods through a redirect and accept a worse checkout, or keep checkout native and offer fewer ways to pay.

Additional Payments puts multiple local payment methods into Shopify's native checkout through one app. The merchant installs one app instead of collecting an app for every method. The shopper sees eligible local methods where they already are. The merchant keeps one order flow to reason about.

That sounds simple because it should feel simple. Most PSPs do not have this. The work was making one app carry the variety underneath without turning checkout into a junk drawer.

<CaseStudyVisuals variant="checkout" />

## The options on the table

Redirect was never really in contention. It is subpar. Sending a shopper elsewhere to pay is the problem, not a version of the solution.

The serious alternative was one standalone app per payment method. On paper, that looks tidy. Each method gets its own surface, its own release cycle, its own little kingdom.

In practice, it is maintenance overhead with a nicer name. Every app has to be reviewed, updated, secured, supported, and kept compatible. Multiply that by every method a merchant might want, and the product team spends its life servicing the catalogue instead of improving checkout.

So we built one native app carrying 80+ local payment methods, the tail end included. The old app also carried 80+ methods. The difference was where the shopper met them.

<CaseStudyVisuals variant="architecture" />

That choice aged well. Recent security enforcement required expiring tokens across apps, and we already had to migrate 9 apps. Imagine adding a standalone app for every payment method on top of that. The maintenance bill would have arrived whether we planned for it or not.

## What we cut

We cut customisation.

In v1, every eligible payment method is shown to every customer, as long as that method supports the checkout currency or region. That means Bancontact can appear for a euro checkout even though it is only relevant in Belgium. It is eligible by currency. It is not necessarily useful to that shopper.

We also generalised some payment flows. A few methods could have routed shoppers directly to their login page. Instead, they pass through an intermediate Airwallex page first. We optimise the direct experience for the big methods, including Klarna, Afterpay, and Wero today, and accept a more generic path for the rest.

I would make that trade again for v1. Customisation is valuable, but it was not the blocker. The blocker was native access to local methods at all. Shipping the broad version first gave merchants the thing they were asking for, and gave us real usage to learn from instead of opinions about which toggles mattered.

The cost is visible, though. Checkout can show methods that are technically eligible and practically irrelevant. That is the next layer of polish, not a reason to delay the core product.

## What happened after launch

Additional Payments scaled to **$2M in volume processed across 150 merchants in 6 months**.

I care about that number because it says merchants did not just install the app and admire it. Shoppers used it. Coverage turned into adoption, which is the only version of coverage I trust.

Not much broke, which still surprises me a little. The plugin worked really well. The main confusion was around automatic currency conversion. Payment methods that require currency conversion sit under an "Additional options" button that expands the list. Some merchants found that display confusing.

It was not a major issue in practice, because most Shopify merchants do not enable automatic currency conversion. But it is a useful reminder that hiding complexity is not the same as explaining it. A collapsed list can be tidy and still leave the merchant wondering where the methods went.

## What I take from it

Coverage is not distribution. It is not even adoption. A payment method can be supported, listed, and technically live, then still fail the merchant because the shopper has to leave checkout to use it.

The product call here was to remove that leak first, accept rough edges in customisation, and refuse an architecture that would tax every future method. One app. Native checkout. Measure whether merchants and shoppers actually use it.

That is the through-line in my work. I build things to solve problems, and I measure them to know whether they actually did. My [checkout optimisation piece](https://www.airwallex.com/global/blog/airwallex-additional-payments-shopify-local-payment-methods) goes deeper on the checkout thinking. The headline number is also on my [resume](/resume).

If you are working on payments, integrations, or getting a platform product adopted, [ask Advocado](/#chat) to help you get in touch.
