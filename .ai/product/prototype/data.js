/* Fictional scenario from the product brief. Not real people, and not a secret. */
(function (root) {
  function wordsUnder1000(n) {
    var ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    var tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? "-" + ones[n % 10] : "");
    return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + wordsUnder1000(n % 100) : "");
  }

  function amountInWords(raw) {
    var cleaned = String(raw || "").replace(/[$,\s]/g, "");
    if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return "";
    var parts = cleaned.split(".");
    var dollars = Number(parts[0]);
    var cents = ((parts[1] || "") + "00").slice(0, 2);
    if (!isFinite(dollars) || dollars > 999999999) return "";
    var scales = [[1000000000, "Billion"], [1000000, "Million"], [1000, "Thousand"]];
    var rest = dollars;
    var chunks = [];
    for (var i = 0; i < scales.length; i++) {
      var scale = scales[i][0];
      if (rest >= scale) {
        chunks.push(wordsUnder1000(Math.floor(rest / scale)) + " " + scales[i][1]);
        rest = rest % scale;
      }
    }
    if (rest || !chunks.length) chunks.push(wordsUnder1000(rest));
    return chunks.join(" ") + " and " + cents + "/100 Dollars";
  }

  var fields = [
    { id: "buying_company_name", name: "General contractor name", description: "Legal name of the company issuing the subcontract." },
    { id: "scope_contract_number", name: "Subcontract number", description: "The number of this subcontract." },
    { id: "project_name", name: "Project name", description: "Name of the construction project." },
    { id: "scope_name", name: "Scope name", description: "Short name of the trade or scope." },
    { id: "effective_date", name: "Date the subcontract takes effect", description: "The date this subcontract takes effect. It is not the day the work starts.", uncertain: true },
    { id: "buying_company_issuing_office_address", name: "General contractor office", description: "Address of the office that issues the subcontract.", wide: true },
    { id: "selling_company_name", name: "Subcontractor name", description: "Legal name of the subcontractor." },
    { id: "selling_company_issuing_office_address", name: "Subcontractor address", description: "Address of the subcontractor's office.", wide: true },
    { id: "project_number", name: "Project number", description: "The contractor's number for this project." },
    { id: "project_location_address", name: "Project address", description: "Address of the job site.", wide: true },
    { id: "project_owner_name", name: "Project owner", description: "The owner of the project." },
    { id: "selling_company_license_number", name: "Subcontractor license", description: "The subcontractor's license number." },
    { id: "scope_description", name: "Scope of work", description: "The work this subcontractor will do.", wide: true, long: true },
    { id: "scope_amount", name: "Contract amount", description: "The subcontract sum in dollars. The words follow this number, and you do not type them.", wide: true, money: true },
    { id: "project_estimated_start_date", name: "Start of work", description: "The day the work starts on the job." },
    { id: "project_estimated_end_date", name: "Completion of work", description: "The day the work must be substantially complete." },
    { id: "retainage", name: "Retainage", description: "The share held back on each payment. The words and the number stay together.", uncertain: true, wide: true },
    { id: "buying_company_default_signer_name", name: "General contractor signer", description: "The person who signs for the contractor." },
    { id: "selling_company_default_signer_name", name: "Subcontractor signer", description: "The person who signs for the subcontractor." },
    { id: "buying_company_default_signer_title", name: "General contractor signer title", description: "Job title of the person who signs for the contractor." },
    { id: "selling_company_default_signer_title", name: "Subcontractor signer title", description: "Job title of the person who signs for the subcontractor." }
  ];

  var office = "1450 Harbor Point Drive, Suite 300, Tampa, FL 33602";
  var contractor = "Northgate Builders, Inc.";
  var gcSigner = "Daniel R. Whitaker";
  var gcTitle = "Vice President of Operations";

  var gulfstreamScope = "Heating, ventilation and air conditioning systems, including rooftop units, variable air volume boxes, ductwork, exhaust fans, building automation controls, testing, adjusting and balancing, as shown on drawings M-001 through M-305.";
  var summitScope = "Complete electrical systems for the four-story medical office building, including the main switchgear, power distribution, branch circuits, lighting and lighting controls, emergency generator connection, fire alarm rough-in and all associated testing, as shown on drawings E-001 through E-412.";
  var palmettoScope = "Cold-formed metal stud framing, gypsum board partitions and ceilings, acoustical insulation, taping and finishing to Level 4, and fire-rated assemblies for the new two-story classroom wing, as shown on drawings A-201 through A-240.";

  function values(extra) {
    var base = {
      buying_company_name: contractor,
      buying_company_issuing_office_address: office,
      buying_company_default_signer_name: gcSigner,
      buying_company_default_signer_title: gcTitle
    };
    Object.keys(extra).forEach(function (key) { base[key] = extra[key]; });
    return base;
  }

  var sources = [
    {
      id: "gulfstream",
      fileName: "subcontract-gulfstream-mechanical.docx",
      recognition: "Gulfstream Mechanical",
      project: "Riverside Medical Office Building",
      values: values({
        selling_company_name: "Gulfstream Mechanical Services, Inc.",
        selling_company_issuing_office_address: "77 Commerce Way, Clearwater, FL 33760",
        selling_company_license_number: "CMC1250937",
        selling_company_default_signer_name: "Thomas J. Oyelaran",
        selling_company_default_signer_title: "Chief Executive Officer",
        project_name: "Riverside Medical Office Building",
        project_number: "NB-2026-031",
        project_location_address: "2200 W. Kennedy Blvd, Tampa, FL 33609",
        project_owner_name: "Riverside Health Partners, LLC",
        scope_contract_number: "NB-2026-031-SC-022",
        scope_name: "HVAC Work",
        scope_description: gulfstreamScope,
        scope_amount: "$956,200.00",
        project_estimated_start_date: "April 20, 2026",
        project_estimated_end_date: "January 15, 2027",
        effective_date: "March 9, 2026",
        retainage: "ten percent (10%)"
      })
    },
    {
      id: "summit",
      fileName: "subcontract-summit-ridge-electric.docx",
      recognition: "Summit Ridge Electric",
      project: "Riverside Medical Office Building",
      values: values({
        selling_company_name: "Summit Ridge Electric, LLC",
        selling_company_issuing_office_address: "410 Industrial Parkway, Unit B, Brandon, FL 33511",
        selling_company_license_number: "EC13008421",
        selling_company_default_signer_name: "Maria L. Santos",
        selling_company_default_signer_title: "President",
        project_name: "Riverside Medical Office Building",
        project_number: "NB-2026-031",
        project_location_address: "2200 W. Kennedy Blvd, Tampa, FL 33609",
        project_owner_name: "Riverside Health Partners, LLC",
        scope_contract_number: "NB-2026-031-SC-014",
        scope_name: "Electrical Work",
        scope_description: summitScope,
        scope_amount: "$1,284,500.00",
        project_estimated_start_date: "April 6, 2026",
        project_estimated_end_date: "December 18, 2026",
        effective_date: "March 2, 2026",
        retainage: "ten percent (10%)"
      })
    },
    {
      id: "palmetto",
      fileName: "subcontract-palmetto-drywall.docx",
      recognition: "Palmetto Drywall",
      project: "Lakewood Elementary School Addition",
      values: values({
        selling_company_name: "Palmetto Drywall & Framing Co.",
        selling_company_issuing_office_address: "1925 Old Tampa Highway, Lakeland, FL 33815",
        selling_company_license_number: "CBC1261544",
        selling_company_default_signer_name: "Angela Brooks-Whitfield",
        selling_company_default_signer_title: "Managing Member",
        project_name: "Lakewood Elementary School Addition",
        project_number: "NB-2026-047",
        project_location_address: "8800 Lakewood Ranch Road, Sarasota, FL 34240",
        project_owner_name: "Coastal County School Board",
        scope_contract_number: "NB-2026-047-SC-005",
        scope_name: "Metal Framing and Drywall Work",
        scope_description: palmettoScope,
        scope_amount: "$412,750.00",
        project_estimated_start_date: "June 1, 2026",
        project_estimated_end_date: "October 30, 2026",
        effective_date: "May 11, 2026",
        retainage: "five percent (5%)"
      })
    },
    {
      id: "stand-in",
      standIn: true,
      fileName: "",
      recognition: "Sample subcontract",
      project: "Cypress Yard Equipment Shed",
      values: values({
        selling_company_name: "Cedar Lane Painting Co.",
        selling_company_issuing_office_address: "900 Cypress Lane, Plant City, FL 33563",
        selling_company_license_number: "PCC1502208",
        selling_company_default_signer_name: "Elena Voss",
        selling_company_default_signer_title: "Owner",
        project_name: "Cypress Yard Equipment Shed",
        project_number: "NB-2026-088",
        project_location_address: "4400 Paul Buchman Highway, Plant City, FL 33565",
        project_owner_name: "Northgate Builders, Inc.",
        scope_contract_number: "NB-2026-088-SC-003",
        scope_name: "Painting",
        scope_description: "Interior and exterior painting of the new equipment shed, including surface preparation, primer, and two finish coats, as shown on the project drawings.",
        scope_amount: "$275,000.00",
        project_estimated_start_date: "August 3, 2026",
        project_estimated_end_date: "September 18, 2026",
        effective_date: "July 20, 2026",
        retainage: "ten percent (10%)"
      })
    }
  ];

  var passages = {
    "contract-documents": {
      text: "1.2 The Work shall be performed in accordance with the Contract Documents, including the prime contract between Contractor and Owner, the drawings and specifications, and all addenda issued prior to the Effective Date.",
      suggestName: "Contract documents",
      suggestDescription: "The drawings, specifications, and prime contract this work follows."
    },
    "delay-notice": {
      text: "3.2 Subcontractor shall give Contractor written notice of any delay within seven (7) calendar days after the start of the event causing the delay. Claims not submitted within that period are waived.",
      suggestName: "Delay notice",
      suggestDescription: "How soon a delay has to be reported, and what happens if it is late."
    },
    "payment-applications": {
      text: "4.1 Subcontractor shall submit monthly applications for payment by the 25th day of each month.",
      suggestName: "Payment application day",
      suggestDescription: "The day of the month this subcontractor sends the payment application."
    },
    "payment-timing": {
      text: "4.2 Contractor shall pay Subcontractor within ten (10) days after Contractor receives payment from Owner for the Work covered by the application. Final payment, including retainage, shall be made within thirty (30) days after final acceptance of the Project by Owner.",
      suggestName: "When payment is due",
      suggestDescription: "How soon this subcontract is paid after the owner pays, including the final payment."
    },
    insurance: {
      text: "5.1 Before starting the Work, Subcontractor shall provide certificates of insurance showing commercial general liability coverage of not less than $1,000,000 per occurrence and $2,000,000 in the aggregate, automobile liability of not less than $1,000,000 combined single limit, and workers' compensation as required by Florida law. Contractor and Owner shall be named as additional insureds.",
      suggestName: "Insurance required",
      suggestDescription: "The coverage this subcontractor must show before the work starts."
    },
    indemnity: {
      text: "6.1 To the fullest extent permitted by law, Subcontractor shall indemnify, defend and hold harmless Contractor, Owner and their officers, employees and agents from all claims, damages, losses and expenses, including reasonable attorneys' fees, arising out of the performance of the Work, to the extent caused by the negligent acts or omissions of Subcontractor or anyone for whose acts Subcontractor may be liable. The monetary limitation of this indemnity shall be $2,000,000 per occurrence, as required by Section 725.06, Florida Statutes.",
      suggestName: "Indemnity",
      suggestDescription: "The indemnity this subcontract uses, as written."
    },
    "governing-law": {
      text: "8.1 This Subcontract is governed by the laws of the State of Florida. Venue for any action shall be in Hillsborough County, Florida.",
      suggestName: "Governing law",
      suggestDescription: "The state law and the county for a dispute."
    },
    witness: {
      text: "IN WITNESS WHEREOF, the parties have executed this Subcontract as of the Effective Date.",
      suggestName: "Closing line",
      suggestDescription: "The line above the signatures."
    }
  };

  var blocks = [
    { type: "title", text: "SUBCONTRACT AGREEMENT" },
    { type: "scope" },
    { type: "p", parts: [
      { t: "This Subcontract Agreement (the \"Subcontract\") is entered into as of " },
      { f: "effective_date" },
      { t: " (the \"Effective Date\") by and between " },
      { f: "buying_company_name" },
      { t: ", a Florida corporation with offices at " },
      { f: "buying_company_issuing_office_address" },
      { t: " (\"Contractor\"), and " },
      { f: "selling_company_name" },
      { t: ", with offices at " },
      { f: "selling_company_issuing_office_address" },
      { t: " (\"Subcontractor\")." }
    ]},
    { type: "meta" },
    { type: "h", text: "ARTICLE 1. SCOPE OF WORK" },
    { type: "p", parts: [
      { t: "1.1 Subcontractor shall furnish all labor, materials, equipment, supervision and services necessary to perform the following work (the \"Work\") for the project known as " },
      { f: "project_name" },
      { t: ", located at " },
      { f: "project_location_address" },
      { t: " (the \"Project\"), owned by " },
      { f: "project_owner_name" },
      { t: " (\"Owner\"):" }
    ]},
    { type: "p", parts: [{ f: "scope_description", block: true }] },
    { type: "passage", id: "contract-documents" },
    { type: "h", text: "ARTICLE 2. CONTRACT SUM" },
    { type: "p", parts: [
      { t: "2.1 Contractor shall pay Subcontractor for the full and proper performance of the Work the sum of " },
      { f: "scope_amount" },
      { t: " (the \"Contract Sum\"), subject to additions and deductions by written Change Order." }
    ]},
    { type: "h", text: "ARTICLE 3. TIME" },
    { type: "p", parts: [
      { t: "3.1 Subcontractor shall commence the Work on " },
      { f: "project_estimated_start_date" },
      { t: " and shall achieve Substantial Completion of the Work no later than " },
      { f: "project_estimated_end_date" },
      { t: ". Time is of the essence." }
    ]},
    { type: "passage", id: "delay-notice" },
    { type: "h", text: "ARTICLE 4. PAYMENT" },
    { type: "passage", id: "payment-applications" },
    { type: "p", parts: [
      { t: "Progress payments shall be made less retainage of " },
      { f: "retainage" },
      { t: " of each approved application." }
    ]},
    { type: "passage", id: "payment-timing" },
    { type: "h", text: "ARTICLE 5. INSURANCE" },
    { type: "passage", id: "insurance" },
    { type: "h", text: "ARTICLE 6. INDEMNIFICATION" },
    { type: "passage", id: "indemnity" },
    { type: "h", text: "ARTICLE 7. NOTICES" },
    { type: "p", parts: [
      { t: "7.1 Notices to Contractor shall be sent to " },
      { f: "buying_company_default_signer_name" },
      { t: ", " },
      { f: "buying_company_name" },
      { t: ", " },
      { f: "buying_company_issuing_office_address" },
      { t: ". Notices to Subcontractor shall be sent to " },
      { f: "selling_company_default_signer_name" },
      { t: ", " },
      { f: "selling_company_name" },
      { t: ", " },
      { f: "selling_company_issuing_office_address" },
      { t: "." }
    ]},
    { type: "h", text: "ARTICLE 8. GOVERNING LAW" },
    { type: "passage", id: "governing-law" },
    { type: "passage", id: "witness" },
    { type: "signatures" }
  ];

  var meta = [
    ["Project", "project_name"],
    ["Project Number", "project_number"],
    ["Project Location", "project_location_address"],
    ["Owner", "project_owner_name"],
    ["Subcontract Number", "scope_contract_number"],
    ["Subcontractor License No.", "selling_company_license_number"]
  ];

  var header = [
    { f: "buying_company_name", upper: true },
    { t: "Subcontract No. " },
    { f: "scope_contract_number" },
    { t: "Project: " },
    { f: "project_name" }
  ];

  var bayside = {
    selling_company_name: "Bayside Concrete Co.",
    selling_company_issuing_office_address: "5100 Gandy Blvd, Tampa, FL 33611",
    selling_company_license_number: "CGC1533310",
    scope_name: "Concrete",
    scope_description: "Concrete foundations and slab on grade",
    scope_amount: "$638,000.00",
    project_estimated_start_date: "July 13, 2026",
    project_estimated_end_date: "November 20, 2026",
    selling_company_default_signer_name: "Luis Ferreira",
    selling_company_default_signer_title: "Owner"
  };

  root.CC_DATA = {
    fields: fields,
    sources: sources,
    passages: passages,
    blocks: blocks,
    meta: meta,
    header: header,
    amountInWords: amountInWords,
    bayside: bayside,
    previewTitle: "Northgate subcontract",
    previewCategory: "Schools",
    previewFixed: ["buying_company_issuing_office_address", "buying_company_default_signer_title"]
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
