---
title: The power of knowing how to ask
author: Giacomo
pubDatetime: 2026-12-26T14:29:00Z
featured: false
draft: false
tags:
  - blog
  - Harness
description: A possible way to ask better questions
prompt: "I have been considering this idea lately when using AI, more specifically LLMs. Right now the interaction with AI goes through harnesses, meaning software designed to interact with LLMs and providing all the tools required. I am thinking to provide a shift to this architecture, or at least evaluate if this makes sense in your opinion: a small LLM running locally talking to a LLM running on servers, like cluade. I think there might be several benefits of this proxy architecture: one among the others is  lucidity of localc LLMs can really empower prompts created by humans and eventually discover new ways when the local one interacts with the remote - most powerful - one. I am thinking something like human in the loops between two LLMs, where the human drives the intent but the two LLMs provides the required rigidity but also sane contradiction."
---
I really like listening to smart people, but I am not lucky enough to engage with them regularly. When I have the opportunity to have such discussions, I always think: how can I ask the right questions to get the most out of the conversation?

Asking the right question is one of the most complex human tasks. The word "right" in that sentence has many angles, but one probably dominates my thoughts: the question should never imply the answer. A good question should stimulate the person answering, so that they can give their best answer. In the same way, writing the right prompt is crucial nowadays.

Here's my thought: how can I make sure I am asking the right question?

Suppose I am having a conversation with two other people. We start the discussion and I express my intent, but it takes a few rounds before the right context is laid out and everyone is on the same page. What I also feel sometimes, whenever I talk with friendly, smart people, is that they really help me refine my thoughts into the right questions. So I would like to replicate this setup when using LLMs. More specifically, I imagine having one friend (the local LLM) who is more open and asks me what I mean instead of guessing, while the other friend (the frontier LLM) is smarter than the first, and way smarter than me, but doesn't always share its full opinion. Sometimes I feel restricted by frontier models: they are designed not to answer every question, for example on security or ML training. Smart people do something similar when they keep some of their ideas to themselves. But even when the smarter friend doesn't answer everything, can a better question still get the most out of what it is willing to share?

Here's the setup I have in mind:

```mermaid
flowchart LR
    subgraph M["My machine: the harness hosts the conversation"]
        direction TB
        H(["Me<br/>sets the intent<br/>can step in"])
        T[("Conversation<br/>all three see it")]
        L["Local model<br/>the open friend"]
    end
    subgraph K["Cloud"]
        R["Frontier model<br/>smarter friend"]
    end
    H <--> T
    L <--> T
    T <--> R
    style M fill:transparent,stroke:#888,stroke-dasharray:4 4
    style K fill:transparent,stroke:#888,stroke-dasharray:4 4
```

The three of us share one conversation, hosted by a harness on my machine: the software around a model that gives it tools and enforces the rules. Every message from any of us lands in that conversation, so the two models never talk behind my back. The local model is the open friend. It asks me what I mean instead of guessing, and helps me turn it into a question. The frontier model is the smarter friend. Either of us can put a question to it, and its answers come back in full for both of us to read. I don't approve each message: I follow everything as it happens and can step in at any moment, as I would with two friends. When an answer is unclear or incomplete, the local model asks the next question, or I do.

I call this setup **3-Way Conversation**: three participants in one conversation, where everyone hears everything and anyone can speak.
