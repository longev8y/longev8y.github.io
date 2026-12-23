---
reviewed: true
title: "AI Prototype to Production: How Long It Takes | LONGEV8Y"
description: "A tested AI prototype is about five weeks away from being a live product. See where those weeks go, which ones you can shorten and when it’s ready."
crumb: "Prototype to production"
question: "How long does it take to get an AI prototype into production?"
h1:
  ink: "How long does it take to get an AI prototype into production?"
answer:
  lead: "Plan on about five weeks from a prototype that passes its tests to a live product, if it does one job and a person checks its work."
  rest: "That is what our own eight-week plan allows, after three weeks to choose the job and prove it. Very little of the time goes into the model. Most of it goes into everything around it."
order: 2
category: "ai-engineering"
service: "ai-mvp-build"
cover: "time"
summary: "Where the weeks go after the demo, which ones you can shorten, and how to tell when it’s ready."
tldr:
  - "A prototype shows that the AI can do the job. A product has to keep doing it for strangers, every day."
  - "In our plan, weeks 1 to 3 prove the job and weeks 4 to 8 turn it into a product."
  - "You can shorten the waiting: for access, for decisions, for real cases. You can’t safely shorten the testing."
  - "Delays tend to come from things nobody owns, such as another team’s system or a missing decision."
  - "It’s ready when it passes its tests, somebody can switch it off, and every alert has a name next to it."
faqs:
  - question: "Can a prototype go live as it is?"
    answer: "For strangers, no: it has no sign-in, no limits and no record of what it did. If two or three of your own people use it and check every answer, it can be useful while the real version is being built."
  - question: "Why does it take longer than the demo suggested?"
    answer: "Because the demo only showed the model. The weeks go into access, screens, limits, logs and testing it on cases nobody picked in advance."
  - question: "Is eight weeks realistic for a large company?"
    answer: "For one job with a person checking it, yes, if access is arranged early. Adding AI to a product that already has many users is a different project, and we plan twelve weeks for that."
author: "ishan-sheth"
published: 2026-12-22
updated: 2026-12-22
---
## What changes between a prototype and a live product?

Mostly, who uses it. A prototype is tried by people who want it to work. A product is used by people who just want their answer and will close the tab if they don't get it.

| What changes | In a prototype | In a live product |
| --- | --- | --- |
| Users | You, and the people who built it | Strangers, most of them in a hurry |
| Input | Cases you picked | Whatever arrives, including the photo taken sideways |
| A wrong answer | Somebody notices and makes a note | It reaches a customer, unless something stops it |
| A bad day | You try again after lunch | People still need another way to get the job done |
| Access | Your own login | Sign-in, permissions and a record of who did what |
| Cost | A few test runs | A bill that grows with every user |

None of these rows is about the AI getting cleverer. The prototype already showed it can do the job. Google's [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) puts it plainly: "Most of the problems you will face are, in fact, engineering problems."

That is good news, in a way. Engineering problems can be listed, given to someone and finished.

## Where do the weeks go?

Here is how our eight weeks are planned for a first version. Yours will differ in length, but the order rarely does.

1. **Week 1: choose the job.** We agree on one job, what a good answer looks like and how often it has to be right.
2. **Weeks 2 and 3: the prototype.** We build a plain version and score it on thirty or more real cases. If the score isn't there, this is the moment to stop.
3. **Week 4: the connections.** Sign-in, access to the systems it reads from, and a safe place to keep the data.
4. **Weeks 5 and 6: the product around the model.** Screens, limits on what the AI may do, logs, and a way for a person to take over.
5. **Week 7: trying to break it.** Strange input, two people at once, the other system being down, and somebody telling it to ignore its instructions.
6. **Week 8: the launch.** A few real users first, then the rest, with somebody watching and fixing.

Only weeks 2 and 3 are mainly about the AI. If a plan you've been given is nearly all model work, ask where the rest is hiding.

Adding AI to a product that already has users takes longer. We plan twelve weeks, because the release itself is spread out. Your own staff go first, then a small share of users, then everyone.

## Which parts can you shorten?

The waiting. On a small project, the days that disappear are rarely spent working. Somebody is waiting for a login, for an answer or for the old cases to be found.

- **Access.** Ask for logins and permissions in the week you sign, not in the week you need them.
- **Decisions.** Name one person who can say yes. A question that waits for a monthly meeting can cost you a month.
- **Real cases.** Collect thirty before the project begins. It can be an afternoon's work with a shared inbox and somebody who remembers the odd ones.
- **Scope.** One job, one kind of user and, if you can, one language. Everything else goes on a list.

Starting simple helps too. The same Google guide says to "keep the first model simple and get the infrastructure right", because the first model brings the biggest improvement and doesn't need to be fancy.

What you can't safely shorten is the testing. Leave it out and the time isn't saved. It moves to the weeks after launch, when your customers are the ones finding the mistakes.

## What usually causes delay?

Things nobody owns. These four are worth checking for in the first week.

- **The other system.** There's a field no one can explain, or the supplier needs two weeks to open an account. Find out in week 1 who can answer questions about it.
- **Two right answers.** Your two best people mark the same case differently. The AI can't be tested until they agree, and they may never have noticed that they don't.
- **Security left to the end.** Text from outside, such as an email or a web page, can carry instructions that an AI then follows. This is called prompt injection. OWASP, which keeps a list of the main risks in AI applications, says that ["no reliable prevention mechanism exists today"](https://genai.owasp.org/llm2026/llm012026-prompt-injection/). So you plan for it. Give the AI only the access it needs, and have a person confirm anything that can't be undone. That is easy to arrange in week 4 and hard in week 8.
- **A second job slipping in.** It starts with "while you're in there, could it also". Write it down and carry on. The idea will still be there in week 9.

## How do you know it's ready?

When every line below is true. Feeling finished doesn't count.

- It reaches the score you agreed, on cases that were kept aside and never used while building.
- When it isn't sure, it says so or hands over to a person.
- Anything that can't be undone needs a person's yes.
- You can switch it off, and people can still get the job done without it.
- When quality drops or the bill jumps, an alert goes to somebody whose name you know.
- You know what an ordinary month should cost to run.
- For any answer it gave last week, you can find out why it said that.

If one of them isn't true yet, that is your work for this week. It's also a fair list to hand to anyone who tells you the product is done.

## What if you already have a prototype?

Then start by scoring it. Take thirty real cases it has never seen, write down the right answers and count. That takes a day or two, and it tells you more than another month of adding features.

A good score means you can go straight to access, screens and limits. A poor one is useful as well. It usually points at one of three things: unclear instructions, missing source material, or a job that is really two jobs. Each of those is cheaper to fix now than after launch.

If you bring a prototype, our [AI MVP Build](/services/ai-mvp-build/) begins here. We look at the score first, and talk about screens afterwards.
