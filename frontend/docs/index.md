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

I have never been able to leave a system unmeasured.

I started as an engineer. At [SUTD](https://www.sutd.edu.sg/) I studied product development, spent a year as a research officer, and published [IEEE research on spherical rolling robots](https://ieeexplore.ieee.org/document/8014259). Then I built software at [Works Applications](https://www.worksap.sg/) and [Amadeus](https://www.amadeus.com), where I modernized airport dashboards and learned how much I enjoy making complicated systems feel simple.

Somewhere along the way I realised the harder problem is rarely building the thing. It is knowing whether anyone wants it, whether it works, and whether it reaches the people it was built for. That pulled me into product management: buyer-seller chat at [Shopee](https://shopee.sg), platform connectors and data storage at [Workato](https://www.workato.com), and now payment plugins and integrations at [Airwallex](https://airwallex.com), where I am a Senior Product Manager expanding coverage and driving global adoption. I also write about [checkout optimization](https://www.airwallex.com/global/blog/airwallex-additional-payments-shopify-local-payment-methods), because distribution is a product feature, not an afterthought.

I still build. My [Figma plugins](https://www.figma.com/@stevahnes) have reached more than 40,000 users. This site runs its own CI, audits itself with Lighthouse on every pull request, and has six years of analytics behind it, because I treat it like a product with users, not a brochure. And if you want proof rather than claims, try Advocado, the AI assistant on this page. It can answer questions about me and email me on your behalf.

Outside work, the pattern holds. I cycle, including a [120 km loop around Singapore](https://www.strava.com/activities/11811566357) and a triple climb in the Bay Area. I practise yoga and Pilates, lift, and run easy 30 minute runs. During the COVID lockdowns I recorded [30 piano covers in 30 days](https://soundcloud.com/stevanus-satria/sets/piano-covers), because a streak you can measure is a streak you keep.

If you are building products people should actually use, working on payments or integrations, or learning to move from engineering into product, I would love to talk. I mentor aspiring PMs, and I reply. Ask <ContactChatLink message="I'd like to get in touch with Steve!">Advocado</ContactChatLink> to help you get in touch.
