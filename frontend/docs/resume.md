---
outline: false
prev: false
next: false
title: "Resume | Stevanus Satria, Senior Product Manager"
description: "Stevanus Satria is a Senior Product Manager at Airwallex working on payment plugins, integrations and merchant adoption, with 8+ years across fintech, B2B SaaS and consumer products."
keywords: "Stevanus Satria resume, senior product manager resume, Airwallex, payments, fintech, payment integrations, Shopify, PrestaShop, Salesforce Commerce Cloud, Workato, Shopee, Amadeus, B2B SaaS, Singapore, Kellogg, SUTD"
author: "Stevanus Satria"
head:
  - - meta
    - property: og:title
      content: "Resume | Stevanus Satria, Senior Product Manager"
  - - meta
    - property: og:description
      content: "Stevanus Satria is a Senior Product Manager at Airwallex working on payment plugins, integrations and merchant adoption, with 8+ years across fintech, B2B SaaS and consumer products."
  - - meta
    - property: og:type
      content: profile
---

<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted, nextTick } from 'vue'

const isClient = ref(false)
const downloadButtonRef = ref(null)

onMounted(async () => {
  isClient.value = true

  // Check if we should auto-trigger download (from navigation)
  const urlParams = new URLSearchParams(window.location.search)
  const autoDownload = urlParams.get('auto') === 'true'
  
  if (autoDownload) {
    // Wait for the component to be fully mounted
    await nextTick()
    
    // Try multiple approaches with increasing delays
    const attemptDownload = (attempt = 1) => {      
      // Method 1: Try DOM query
      const downloadBtn = document.querySelector('button[data-download-resume]')
      if (downloadBtn) {
        downloadBtn.click()
        return
      }
      
      // Method 2: Retry if component hasn't loaded yet (max 5 attempts)
      if (attempt < 5) {
        setTimeout(() => attemptDownload(attempt + 1), 300 * attempt)
      } else {
        console.warn('Could not trigger auto-download - component not ready')
      }
    }
    
    // Start the first attempt after a small delay
    setTimeout(() => attemptDownload(), 200)
  }
})

const DownloadResumeButton = defineAsyncComponent({
  loader: () => import('./components/DownloadResume.vue'),
  loadingComponent: {
    template: `<button class="!border-none !py-2.5 !px-6 !text-center !no-underline !inline-block !text-base !m-1 !cursor-wait !rounded-full !font-medium !transition-all !duration-300 !shadow-sm !font-sans !tracking-wide !bg-gray-400 !text-white">Loading...</button>`
  },
  delay: 0,
  timeout: 10000
})
</script>

<div style="text-align: right; margin-bottom: 20px;">
  <ClientOnly>
    <DownloadResumeButton ref="downloadComponentRef" filename="Stevanus SATRIA.pdf" />
  </ClientOnly>
</div>

# STEVANUS SATRIA

[LinkedIn](https://www.linkedin.com/in/stevanussatria) | [stevanus.satria@gmail.com](mailto:stevanus.satria@gmail.com) | (65) 8366 8579 | [www.stevanussatria.com](https://www.stevanussatria.com)

## Personal Profile

Senior Product Manager with 8+ years across fintech, B2B SaaS and consumer products, with an engineering background I still build on. At Airwallex I own payment plugins and integrations, expanding coverage and driving merchant adoption. I build to solve concrete customer problems, and measure whether they actually did. Previously Workato connectors and data storage, Shopee buyer-seller chat, and Amadeus airport systems. Fluent in English, Indonesian and Malay, with conversational Chinese.

## Core Competencies

Payments and integrations • Platform partnerships • Product strategy • Go-to-market and distribution • API design • SQL • TypeScript • Node.js • Vue • Angular • Figma • Postman • Agile and Scrum • Docs-as-code

## Work Experience

### Airwallex

**Senior Product Manager** | Singapore | October 2025 – Present

- Led Shopify Additional Payments, bringing 80+ local payment methods into native checkout through one app, not redirects or an app per method, a capability most PSPs do not have. Reached $2M across 150 merchants in 6 months, with APM Monaco as flagship merchant.
- Expanded e-commerce integration coverage from 5 to 7 platforms with the PrestaShop official module and Salesforce Commerce Cloud cartridge. Scaled PrestaShop from 0 to $500K processed in 6 months.
- Launched OpenTable reservation payments, Airwallex's first non-e-commerce vertical, live across 8 markets and a reusable blueprint for partner-led distribution.
- Own coverage and adoption strategy for payment plugins, focused on distribution: merchants actually using what we build, not just listing it.

### Workato

**Senior Product Manager** | Singapore | March 2025 – October 2025  
**Product Manager** | Singapore | June 2022 – March 2025

- Led Workato Data Tables general availability launch as Lookup Tables' successor for all Workato users.
- Released native XSLT and XSD support adopted by enterprise customers contributing to over US$1 million in ARR.
- Stabilised legacy database, cutting maximum query time by 96% and freeing 277GB of storage.
- Spearheaded migration of 90% of customers using code connectors to sandboxed execution.

### Shopee

**Senior Associate, Product Management** | Singapore | March 2021 – June 2022

- Enhanced chat safety by releasing QR code detection feature and monitoring dashboard, achieving >90% detection rate.
- Integrated anti-fraud system protecting Shopee Chat's internal API from fraudulent and spam usage.
- Launched internal quality control portal for auditing Shopee Chat messages.
- Reduced page load time of Shopee's App Chat by 50% and removed loading state while scrolling across all platforms.

### Amadeus IT Group

**System Analyst (Software Engineer)** | Singapore | April 2020 – March 2021  
**Amadeus IT Graduate (Technical Business Analyst)** | Singapore | July 2018 – March 2020

- Modernised airport dashboards and map UI across three Airport Management Suite modules, supporting up to 5x more data on the viewport.
- Launched cross-functional biometric initiative pilot in 2019 with Ljubljana Airport, attaining a 75% success rate.

### Works Applications Co., Ltd.

**Software Engineer** | Singapore | October 2017 – June 2018

- Built features for a human resource management mobile app in plain JavaScript.

### Singapore University of Technology and Design (SUTD)

**Research Officer** | Singapore | October 2016 – Sep 2017

- Published an IEEE paper on novel open-loop algorithm to control the locomotion and behaviour of spherical rolling robots.

## Education

### Singapore University of Technology and Design (SUTD)

**Bachelor of Engineering (Product Development)** | May 2013 – September 2016

Summa Cum Laude, CGPA: 4.96/5.00

### Catholic Junior College

**GCE A-Level** | January 2011 – December 2012

UAS: 90/90, H3 Physics (Merit)

## Awards and Certifications

- Professional Certificate: Strategic Management by Wharton Online | October 2025
- Executive Education: Product Strategy by Northwestern Kellogg Executive Education | May 2024
- Advanced Certified Scrum Product Owner, Certified ScrumMaster, Certified Usability Analyst
- Figma Community plugins with 40,000+ users; ADPList Super Mentor for aspiring product managers
- IES Gold Medal (Top Cohort Graduate) & Keppel Award of Excellence (Senior & Junior Years) | September 2016
- ASEAN Undergraduate Scholarship & Tay Chen Hui Memorial Award (Top Science Student) | July 2013
