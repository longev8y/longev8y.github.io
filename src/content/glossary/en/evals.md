---
reviewed: true
title: "What Are Evals in AI? Definition and Example | LONGEV8Y"
description: "Evals are tests that run an AI on real cases with known answers and count how often it’s right. See an example and how many cases you need to start."
crumb: "Evals"
question: "What are evals?"
h1:
  ink: "What are evals?"
answer:
  lead: "Evals, short for evaluations, are tests that run an AI on real cases with known answers and count how often it’s right."
  rest: "Ordinary software passes or fails. AI gets a score, and you decide which score is good enough."
order: 7
summary: "Tests that run an AI on real cases with known answers and count how often it’s right."
related:
  - "glossary/prompt-engineering"
  - "glossary/human-in-the-loop"
service: "ai-opportunity-sprint"
blocks:
  - type: "define"
    heading: "Why does it matter to you?"
    lead: "Without them, “it seems better” is all anyone can say."
    text: "Every change to an AI product fixes some answers and can spoil others. Evals show you both on the same day. They’re also the only fair way to compare two suppliers, two models, or this month with the last one."
  - type: "define"
    heading: "What does it look like in practice?"
    lead: "Fifty old emails."
    text: "Say a support team picks fifty past emails and writes down the right reply to each. The AI answers all fifty. Most are right, some are clumsy and three are wrong. One of the three promises a refund the company doesn’t give. That is the one to fix first, whatever the total says."
  - type: "define"
    heading: "What do people get wrong?"
    lead: "Testing only the easy ones."
    text: "The cases that come to mind first are the ones that work. Add the blurry photo, the angry message, the question in two languages and the one with no right answer. And keep a few cases aside that nobody has used while building."
faqs:
  - question: "How many cases do we need?"
    answer: "Thirty good ones are enough to start, and far better than none. Add every mistake you find later, and the set grows with the product."
  - question: "Who should write the right answers?"
    answer: "The person who does the job today. If two people disagree about an answer, settle that between them before you ask the AI."
source:
  label: "Define success criteria and build evaluations, Anthropic"
  url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests"
author: "ishan-sheth"
published: 2026-12-22
updated: 2026-12-22
---
