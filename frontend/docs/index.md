---
layout: home
title: "Home"
description: "Welcome to Stevanus Satria's portfolio. Senior Product Manager at Airwallex with 8+ years of experience in B2B SaaS, product management, and frontend development. Chat with Advocado, my AI assistant!"
keywords: "Stevanus Satria, product manager, software engineer, Workato, Airwallex, B2B SaaS, frontend developer, Singapore, portfolio"
author: "Stevanus Satria"
head:
  - - meta
    - property: og:title
      content: "Home"
  - - meta
    - property: og:description
      content: "Welcome to Stevanus Satria's portfolio. Senior Product Manager at Airwallex with 8+ years of experience in B2B SaaS, product management, and frontend development. Chat with Advocado, my AI assistant!"
  - - meta
    - property: og:type
      content: website
  - - meta
    - name: twitter:title
      content: "Home"
  - - meta
    - name: twitter:description
      content: "Welcome to Stevanus Satria's portfolio. Senior Product Manager at Airwallex with 8+ years of experience in B2B SaaS, product management, and frontend development. Chat with Advocado, my AI assistant!"
  - - meta
    - name: twitter:card
      content: summary_large_image

hero:
  name: "Stevanus Satria"
  text: "Product Manager"
  image:
    src: /me.webp
    alt: Stevanus Satria
  actions:
    - theme: brand
      text: Let's Chat
      link: "#chat"
    - theme: alt
      text: Services
      link: /services
    - theme: alt
      text: Download Resume
      link: /resume?auto=true

features:
  - title: ⌛ 8+
    details: Years of Experience
  - title: 💳 Fintech
    details: Primary Domain Expertise
  - title: ☁️ SaaS/Cloud
    details: Primary Architecture Expertise
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { defineAsyncComponent } from 'vue'
const ContactChatLink = defineAsyncComponent(() => 
  import('./components/ContactChatLink.vue')
)

onMounted(() => {
  const chatButton = document.querySelector('a[href="#chat"]')
  
  if (chatButton) {
    chatButton.removeAttribute('href')
    chatButton.setAttribute('role', 'button')
    chatButton.style.cursor = 'pointer'
    chatButton.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('activateChat', {
        detail: {
          message: "I'd like to schedule a chat with Steve!"
        }
      }))
    })
  }
})
</script>

## Hi, I'm Steve 👋

**I build things to solve problems, and I measure them to know whether they actually did.**

I started as an engineer. I studied product development at [SUTD](https://www.sutd.edu.sg/), stayed on as a research officer, and published [IEEE research on spherical rolling robots](https://ieeexplore.ieee.org/document/8014259). After that I built software at [Works Applications](https://www.worksap.sg/) and [Amadeus](https://www.amadeus.com), where I modernised airport dashboards and learned how much I enjoy making complicated systems feel simple.

Somewhere along the way, I realised the harder problem is rarely building the thing. It is knowing who it is for, how they will find it, and whether it actually works for them. That pulled me into product management: buyer-seller chat at [Shopee](https://shopee.sg), platform connectors and data storage at [Workato](https://www.workato.com), and now payment plugins and integrations at [Airwallex](https://airwallex.com), where I am a **Senior Product Manager** expanding coverage and driving global adoption. My piece on [checkout optimisation](https://www.airwallex.com/global/blog/airwallex-additional-payments-shopify-local-payment-methods) emphasises my focus on solving concrete customer problems and **building for impact**, rather than building for its own sake.

I still build. My [Figma plugins](https://www.figma.com/@stevahnes) have reached **more than 40,000 users**. This site is **a product too, not a brochure**. It runs its own CI, audits itself with Lighthouse on every pull request, and scores well on security and performance checks. And if you want proof rather than claims, try Advocado, the AI assistant on this page. It can answer questions about me and email me on your behalf.

Outside work, I cycle, practise yoga and Pilates, go to the gym, and run easy 30-minute runs. My longest ride was a [120 km loop around Singapore](https://www.strava.com/activities/11811566357), and my hardest was a triple climb in the Bay Area. During the COVID lockdowns, I recorded [30 piano covers in 30 days](https://soundcloud.com/stevanus-satria/sets/piano-covers). I track my **personal bests the same way I track product metrics**: to see whether I am improving, and to stay motivated when progress is slow.

In 2027 I am also soft-launching [Services](/services): fractional product management and custom builds for a small number of teams that need senior product judgement and working software.

If you are building products people should actually use, working on payments or integrations, or learning to move from engineering into product, I would love to talk. I mentor aspiring PMs too. Ask <ContactChatLink message="I'd like to get in touch with Steve!">Advocado</ContactChatLink> to help you get in touch.
