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

## Where AI Is Used

AI is used at two points in the workflow:

1. **Document reading:** Gemini or Groq analyze the extracted text and identify potential variable fields, suggesting names and descriptions based on the published catalog. The catalog serves as contextual reference but does not restrict suggestions, allowing the model to identify fields that are not yet included in it.

2. **Manual identification:** when automatic reading misses a phrase, the user can manually select it and ask the AI to suggest a name and description for that passage.

AI acts exclusively as an identification assistant and does not modify the original document content. Every suggestion requires explicit approval or rejection by the user, one at a time. Before approving a suggestion, the user can edit its proposed name and description. Rejected fields remain fixed text in the template.

Additionally, the user has full control to add new Merge Fields during the template review stage by naturally selecting words or phrases directly in the document. This provides the flexibility to identify and create fields that were not detected automatically or suggested by the AI.

No changes are saved as a template until final confirmation. Subcontract filling and document generation are performed entirely without AI.

## **Risks and how to know it works**

| **Risk** | **How to identify / Mitigation** |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The model suggests a phrase that does not actually exist in the document. | Track suggestions that cannot be highlighted in the document. The interface should clearly inform the user whenever this happens. |
| The provider is unavailable, rate-limited, or the model has been discontinued. | Monitor analysis failures through error messages displayed in the interface when reported by users, or through development logs. Verify whether users can retry with another provider and still complete the template-saving process. |
| Malicious files are uploaded. | The system does not yet have file-scanning mechanisms. This protection is planned for a future version. |
| The document contains malicious instructions (prompt injection). | The system does not yet have specific protection mechanisms against prompt injection. This protection is planned for future versions. |
| Formatting issues occur in the generated document. | Structural differences between template values and actual values may affect formatting. The system mitigates this risk by recompiling the entire document with the new fields rather than simply replacing existing values. If formatting issues still occur, the end user can manually edit the downloaded document. For very large documents, this may cause the process to exceed the ten-minute target. |
| Users overlook or fail to understand the manual text selection feature. | The current experience has not been optimized to make this functionality sufficiently clear. A future version should redesign this interaction, focusing on UX and providing clearer instructions to guide users through manually identifying passages. |

The acceptance scenario is Bayside Concrete at the Lakewood Elementary School Addition project: concrete foundations and slab on grade, valued at $638,000.
