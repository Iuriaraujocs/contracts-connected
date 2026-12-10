# Contracts connected — first subcontract

## The problem, and for whom

Contractors already keep subcontract language in Word. Each new job is a copy of the last file, with names, amounts, dates and scope changed by hand. The wording that must stay put is mixed in with the parts that change, so a copied number is easy to miss, and rewriting the clauses is not acceptable.

Contracts connected is the practical path from one of those files to the next subcontract.

- **Create a template.** Upload a filled `.docx`. The app reads it and proposes the phrases that vary from one subcontract to the next as merge fields. Gemini or Groq do that reading; Demo walks the same path with no model and no key. Each suggestion is a yes or a no. Yes turns the phrase into a blank. No locks it into the template. A person can also mark a phrase the analysis missed, and correct a suggested name before saving. Nothing is a template until that confirmation.
- **Generate a contract.** Pick a saved template. The blanks open already filled with the values from the original document, so the work is editing what changed, not retyping the contract. This step does not call a model: it fills the approved blanks, derives the amount in words from the figure, and leaves the locked clauses untouched. A check screen shows the result, and the download is a DOCX ready to send.

It is for the person who sends those subcontracts: one company, no login, starting from a Word file they already use. The goal is to set up the template once and produce the next contract from it, in about the time it would take to copy the last file.

## The flow, screen by screen

Two modes, always visible: **Set up a template** and **Create a subcontract**. Gemini, Groq and Demo stay in a selector in the corner the whole time. There is no login. The interface is in English.

1. **Upload.** She drops one Word file, gives the template a title, and may add a free-text category. The document itself is not shown here. *Read my document* starts the analysis with whatever provider is selected.
2. **Reading.** A short wait. If Gemini or Groq fails, she returns to the upload with the reason in plain language. Title, category and file are still there, so she can switch provider and try again.
3. **Review, one blank at a time.** The subcontract is on the left, with the phrase of the current field highlighted. The panel on the right asks one question: does this change from one subcontract to the next? Yes makes it a blank and shows its description. No locks the text into the template. The click records the decision and opens the next field. On the last field it opens the summary. An uncertain suggestion lets her edit the suggested name and description before answering. Clicking a highlight jumps to that field.
4. **Summary.** Counts of blanks, locked text and any phrase she marked by hand. She can add a blank the analysis missed, go back to review, or save. Nothing is a template until she saves.
5. **Choose a template.** Saved templates appear as cards, and they are still there after a restart.
6. **Fill.** Every blank of the chosen template is on one form, already filled with the value from the original subcontract. She edits them together. This step does not call a model. The amount in words is derived from the figure; she does not type it.
7. **Check and download.** The filled document, with locked clauses untouched. Downloading the DOCX is what "ready to send" means. The generated subcontract is not stored.

## What this does not build, and why

- **No accounts, roles or more than one company.** The brief is one person, on the morning the company signed up. Persistence is one SQLite file.
- **The model never rewrites a clause.** Priya Nair's constraint: the AI proposes which phrases vary, and a person decides. Generation only fills the blanks she approved.
- **No menu of the three sample contracts.** She brings a file from her computer. The samples in `docs/` are examples, not choices the product offers.
- **No preview of the Word file on the upload screen.** The document appears at review, after the analysis, where the highlights are useful.
- **Retainage and the effective date are not fields in the catalog.** When the document contains them, she can keep the phrase as one blank or add it by hand. They are not invented as structured types.
- **No draft.** Leaving before save discards the work. A template exists only after she confirms it.
- **No antivirus, no end-to-end browser suite, no CI.** Called out as later work. Checks today are the automated suite in Docker plus manual QA.
- **No automatic retry and no silent fallback between providers.** A failure stops the flow and says why, so a bad reading is never hidden behind another model.

## Where AI is used, and how a person stays in control

AI runs in three moments, all chosen by the person: reading the document, trying again after a failure, and suggesting a name and description for an uncertain or hand-marked phrase. Gemini and Groq compare the text with the published catalog and return suggestions only: the phrase, a name, a description. Demo walks the whole flow without calling a model, so the product can be reviewed with no key and no network.

She stays in control at every step after that. Each suggestion needs an explicit yes or no, one at a time, and nothing is saved until the summary. She can correct a name, reject a phrase so it stays locked, or mark a phrase the analysis missed. The same field covers every occurrence, including headers and footers. Switching provider mid-review does not re-analyze on its own. Filling a subcontract never calls a model: the document is her approved template plus the values she typed.

The document is sent to the model as untrusted data, delimited from the instruction, so text inside the contract cannot redirect the analysis.

## Risks, and how to know it works

| Risk | How to tell |
|---|---|
| A copied number survives into the new subcontract, as the retainage did | Locked clauses of the downloaded DOCX are byte-for-byte the locked clauses of the approved template. The amount in words matches the figure. |
| The model returns a phrase that is not actually in the document, so she decides blind | Count of suggestions that cannot be highlighted. The screen already says so, in words, when it happens. |
| The provider is down, rate-limited, or the model id was retired | Share of analyses that return a provider failure, and whether she retries with another provider and still reaches a saved template. |
| The flow is slower than copying the last file in Word | Time from opening the sample folder to downloading the Bayside subcontract. The target is about ten minutes. |
| She never sends the first one | Templates saved in the first session, and whether a subcontract is downloaded from one of them. |

The acceptance case is Bayside Concrete on the Lakewood Elementary School Addition: concrete foundations and slab on grade, $638,000, starting 13 July 2026, substantially complete 20 November 2026, signed by Luis Ferreira. It is the scenario that proves the flow, not the only subcontract the product can generate.
