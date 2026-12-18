# Routing rules

<!-- Generated from engine/route.ts and config/warranty-terms.json by scripts/jana-routing.sh. Do not edit by hand. -->

Sunclaim checks a fault report in this order and stops at the first step that cannot be answered:

1. Serial number present, else **Needs information** (serial number).
2. Serial number found in the installation register, else **Needs information** (installation record).
3. Report date readable, else **Needs information** (report date).
4. Warranty start date known (the component's own date, otherwise the installation date), else **Needs information** (install date).
5. Report date not before the warranty start date, else **Needs information** (install date, report date).
6. Product warranty from the terms for the component type × brand; workmanship warranty from the installation's period, or the default.
7. The decision table below.

Dates are calendar days in the installer's time zone (`Asia/Kuala_Lumpur`). A warranty of N months that starts on
day D covers up to and including the day before D + N months; a day that does not exist in the target month is
clamped to the month's last day.

## Decision table

Overlap rule: when the product warranty is still active but the fault comes from the installation, the installer's
workmanship warranty applies, because a product warranty excludes improper installation (docs/SOURCES.md S1).

| Fault cause | Product warranty | Workmanship warranty | Decision | Information still needed |
|---|---|---|---|---|
| product | active | active | Manufacturer claim | — |
| product | active | expired | Manufacturer claim | — |
| product | expired | active | Out of warranty | — |
| product | expired | expired | Out of warranty | — |
| product | no terms set | active | Needs information | warranty_terms |
| product | no terms set | expired | Needs information | warranty_terms |
| installation | active | active | Installer workmanship | — |
| installation | active | expired | Out of warranty | — |
| installation | expired | active | Installer workmanship | — |
| installation | expired | expired | Out of warranty | — |
| installation | no terms set | active | Installer workmanship | — |
| installation | no terms set | expired | Out of warranty | — |
| unknown | active | active | Needs information | fault_cause |
| unknown | active | expired | Needs information | fault_cause |
| unknown | expired | active | Needs information | fault_cause |
| unknown | expired | expired | Out of warranty | — |
| unknown | no terms set | active | Needs information | fault_cause, warranty_terms |
| unknown | no terms set | expired | Needs information | fault_cause, warranty_terms |

For a claim, the evidence still missing is the evidence the applicable terms ask for minus the evidence already
attached to the report.

## Terms (sample terms)

Fictional brands and warranty periods for demonstration only. They are not any real manufacturer's terms. Replace them on the admin page with the terms in your own supplier documents.

Workmanship warranty (default): 60 months; evidence: fault_photos, installer_inspection, commissioning_report.

| Component type | Brand | Product warranty | Evidence the manufacturer asks for |
|---|---|---|---|
| panel | Arunel | 144 months | fault_photos, serial_label_photo, proof_of_purchase, string_test_results |
| panel | Ostrid | 120 months | fault_photos, serial_label_photo, proof_of_purchase |
| inverter | Quillox | 60 months | serial_label_photo, proof_of_purchase, error_code_log, monitoring_export |
| battery | Vantrel | 120 months | serial_label_photo, proof_of_purchase, commissioning_report, monitoring_export |
