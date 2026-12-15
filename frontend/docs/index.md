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

I'm a product manager who still writes code.

I started as an engineer. I studied product development at [SUTD](https://www.sutd.edu.sg/), stayed on as a research officer, and published [IEEE research on spherical rolling robots](https://ieeexplore.ieee.org/document/8014259). After that I built software at [Works Applications](https://www.worksap.sg/) and [Amadeus](https://www.amadeus.com), where I worked on airport dashboards and reporting tools.

I moved into product management because I kept asking the same questions: who is this for, how will they find it, and how do we know it works? At [Shopee](https://shopee.sg) I worked on buyer-seller chat. At [Workato](https://www.workato.com) I managed platform connectors and data storage. Today I am a Senior Product Manager at [Airwallex](https://airwallex.com), where I expand payment plugin coverage and help more merchants adopt our integrations. I also write about [checkout optimization](https://www.airwallex.com/global/blog/airwallex-additional-payments-shopify-local-payment-methods). Every extra step in checkout gives shoppers another reason to leave, and I like removing those steps.

I still build things on the side. My [Figma plugins](https://www.figma.com/@stevahnes) have reached more than 40,000 users. This website has its own CI pipeline, Lighthouse audits on every pull request, and six years of analytics, because I wanted to know if anyone actually visits. You can also chat with Advocado, the AI assistant on this page. It can answer questions about me and send me an email for you.

Outside work, I cycle, practise yoga and Pilates, go to the gym, and run easy 30 minute runs. My longest ride was a [120 km loop around Singapore](https://www.strava.com/activities/11811566357). During the COVID lockdowns, I recorded [30 piano covers in 30 days](https://soundcloud.com/stevanus-satria/sets/piano-covers) and put them on SoundCloud.

If you work on payments or integrations, if you are moving from engineering into product, or if you just want to compare notes on building things people use, I would love to hear from you. I also mentor aspiring PMs. Ask <ContactChatLink message="I'd like to get in touch with Steve!">Advocado</ContactChatLink> to help you get in touch.
