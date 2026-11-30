# StartAnalyze User Study Questionnaire

**Before starting:** ask each participant to validate one startup idea of their own (or pick one from `experiments/ideas.json`). They should then explore the dashboard, financial simulator, risk page and report for about 15 minutes.

Copy the questions into a Google Form. Each answer is a number from **1 (Strongly disagree)** to **5 (Strongly agree)**.

## Part A: System Usability Scale (SUS), standard wording; do not change it
1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to be able to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

## Part B: Usefulness of each section (1 = not useful, 5 = very useful)
- U1 Market Intelligence (TAM/SAM/SOM, trends)
- U2 Competitor Analysis
- U3 Customer Personas
- U4 Financial Simulator
- U5 Risk Heatmap
- U6 Validation Score breakdown
- U7 Final Report (SWOT, 30/90-day plan)

## Part C: Trust and transparency (1 to 5)
- T1 I understood why my idea received its score.
- T2 The confidence labels (verified / estimated / hypothesis) helped me judge how much to trust each figure.
- T3 I would use this report to decide whether to pursue an idea.

## Participant info (for the paper's demographics)
- Role: Student founder / Student (non-founder) / Faculty / Working professional
- Have you previously done any startup validation? Yes / No

## Exporting
Export the responses as CSV. Name the columns exactly `Q1..Q10, U1..U7, T1..T3, Role`, then save the file as `experiments/user-study/responses.csv` and run:

```
node experiments/user-study/score-sus.mjs
```
