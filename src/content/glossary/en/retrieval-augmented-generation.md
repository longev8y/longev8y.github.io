---
reviewed: true
title: "What Is Retrieval-Augmented Generation (RAG)? | LONGEV8Y"
description: "RAG means giving an AI model the right pages from your own documents before it answers. See why that matters to a buyer, an example and a mistake."
crumb: "Retrieval-augmented generation (RAG)"
question: "What is retrieval-augmented generation?"
h1:
  ink: "What is retrieval-augmented generation?"
answer:
  lead: "Retrieval-augmented generation, or RAG, means finding the right pages in your own documents and giving them to the AI model with the question, so it answers from those pages and not from memory."
  rest: "It is how an assistant can know what your staff handbook says."
order: 4
summary: "Giving an AI model the right pages from your own documents before it answers, so it doesn’t work from memory."
related:
  - "glossary/large-language-model"
  - "glossary/evals"
service: "ai-mvp-build"
blocks:
  - type: "define"
    heading: "Why does it matter to you?"
    lead: "You can check the answer."
    text: "Because the model was handed a page, it can tell you which one. Your staff can open it and see for themselves. And when the rules change, you replace the document. Nobody has to train anything again."
  - type: "define"
    heading: "What does it look like in practice?"
    lead: "A question about leave."
    text: "Somebody new asks the HR assistant how many days they can carry over. It finds the two paragraphs about it in the handbook, answers in one sentence and links to page 31. If the handbook says nothing, the assistant says so and passes the question to HR."
  - type: "define"
    heading: "What do people get wrong?"
    lead: "Blaming the model when the search is at fault."
    text: "When a RAG answer is wrong, the right page was often never found. Check that first. Old versions, scanned pictures of text and three files called “final” do more harm than a weaker model."
faqs:
  - question: "Is RAG better than training our own model?"
    answer: "For facts that change, usually. You update a document and the next answer uses it. Training suits other things better, such as a fixed style or format."
  - question: "Do our documents have to be tidy?"
    answer: "Not perfect, but current. Remove old versions, make sure the text is text and not a picture, and give each file a name that says what’s in it."
source:
  label: "The 2020 paper that introduced it, by Patrick Lewis and others"
  url: "https://arxiv.org/abs/2005.11401"
author: "ishan-sheth"
published: 2026-12-22
updated: 2026-12-22
---
