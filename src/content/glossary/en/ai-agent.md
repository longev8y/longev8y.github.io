---
reviewed: true
title: "What Is an AI Agent? Plain Definition | LONGEV8Y Glossary"
description: "An AI agent is software that gets a goal and works out the steps to reach it, using tools on the way. See an example, the limits it needs and a mistake."
crumb: "AI agent"
question: "What is an AI agent?"
h1:
  ink: "What is an AI agent?"
answer:
  lead: "An AI agent is software that is given a goal and works out the steps to reach it, using tools such as search, a database or an email account on the way."
  rest: "A chatbot answers. An agent acts."
order: 2
summary: "Software that is given a goal and works out the steps to reach it, using tools on the way."
related:
  - "glossary/model-context-protocol"
  - "glossary/guardrails"
service: "embedded-ai-team"
blocks:
  - type: "define"
    heading: "Why does it matter to you?"
    lead: "It can do things, so it can also do the wrong thing."
    text: "An assistant that writes a poor answer wastes a minute. An agent with access to your order system can cancel the wrong order. So most of the work in building one goes into its limits: what it may touch, what needs a person’s yes, and how to undo a step."
  - type: "define"
    heading: "What does it look like in practice?"
    lead: "Chasing a late delivery."
    text: "A customer writes, “Where is my sofa?” The agent finds the order, checks the courier’s page, sees that the parcel is stuck, drafts a reply with a new date and asks a colleague to approve it. That is five steps, two systems and one person."
  - type: "define"
    heading: "What do people get wrong?"
    lead: "Starting with an agent."
    text: "If the steps are always the same, write them down in order and use AI only for the one that needs judgement. That is cheaper, quicker and much easier to test. Anthropic, which makes the Claude models, gives builders similar advice: start simple, and add complexity only when it’s needed."
faqs:
  - question: "What is the difference between an agent and a chatbot?"
    answer: "A chatbot gives you words. An agent uses tools to get something done, so it needs permissions, limits and a record of what it did."
  - question: "Are AI agents safe to use?"
    answer: "That depends on what they can reach. Give each one the least access it needs, have a person confirm anything that can’t be undone, and keep a log you can read."
source:
  label: "Building effective agents, Anthropic"
  url: "https://www.anthropic.com/research/building-effective-agents"
author: "ishan-sheth"
published: 2026-12-22
updated: 2026-12-22
---
