# 00 — Project Brief

## Project name
PF Sahayak

## Tagline
"Understand. Check. Fix. Claim."

## One-line pitch
PF Sahayak redesigns the EPFO citizen experience around what a member is trying to accomplish, using AI to translate confusing rules and rejection remarks into plain language — before a claim fails, and after.

## Problem
EPFO members interact with a system built around form numbers, department terminology, and status codes, not around their actual goal ("I left my job and need my PF"). When a claim is rejected, the portal shows a short remark with no explanation of what it means or what to do next. Members re-file blind, sometimes losing weeks they don't have (job loss, medical need, housing purchase). Note: as of the EPF Scheme, 2026 ("EPFO 3.0"), auto-settlement now covers most claims up to ₹5 lakh and employer attestation has been removed for most cases — but this does **not** remove the underlying friction: it just moves the failure point earlier, to KYC/Aadhaar-seeding and category/eligibility mismatches, which is exactly the class of problem this product targets. See `02_EPFO_RESEARCH.md` for sourcing.

## Target users
Salaried EPF-scheme members — most acutely, someone who has just left a job, or needs housing/medical/education funds, and cannot afford another multi-week delay.

## Solution
A citizen-first web experience (representative EPFO redesign) with one deep, fully-functional journey: **PF Sahayak**, an AI-assisted Claim Readiness Check + Rejection Decoder, layered on top of a small set of representative EPFO service pages.

## AI role
AI performs two jobs, never a third:
1. Turns free-text member input (and free-text/selected rejection remarks) into **structured fields**.
2. Turns **deterministic rule-engine output** into a plain-language, personalized explanation (English/Hindi).
AI never decides eligibility itself — see `08_AI_ARCHITECTURE.md`.

## Innovation
Not "a chatbot bolted onto EPFO." The innovation is the **AI ⇄ rule-engine boundary**: citizens speak naturally, the system reasons in structured, auditable rules, and AI translates in both directions. This is defensible to judges as neither "fake AI" (a static FAQ) nor "unsafe AI" (a model inventing eligibility outcomes).

## Scope (hackathon prototype)
A representative EPFO website shell (Home, Services, Dashboard, Claims, KYC/Profile, Passbook, Transfer, Nomination, Grievance, Help, About) with **all backend data mocked/synthetic**, and one fully-built end-to-end journey: Claim Readiness Check and Rejection Decoder.

## Non-goals
- Not a full EPFO backend re-implementation.
- Not a real government integration of any kind.
- Not an employer-facing or pension-actuarial product.
- Not a production authentication system.

## Hackathon constraints
- Deadline: 28 August 2026 (afternoon). Build window ≈ 1.5 days.
- Must be browser-accessible with instant demo access (no real login).
- Must clearly separate prototype/mock data from real government data.
- Stack: React + Vite + Tailwind + shadcn/ui (frontend), Node.js + Express (backend), OpenAI API, Vercel (deploy), Supabase only if truly required (it is not, for MVP).
