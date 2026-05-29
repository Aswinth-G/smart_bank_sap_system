Backend scaffolding for Smart Banking System

This folder contains templates and instructions to implement the ABAP / HANA backend for the UI5 frontend.

Overview
- HANA DDL script to create tables
- ABAP class skeleton `ZCL_BANK_SERVICE` with core methods
- CDS view example for cashflow analytics
- AMDP example for heavy financial aggregation
- SEGW / OData integration instructions
- Role & auth recommendations

How to use
1. Run the HANA DDL script in your HANA system (or create tables in SE11 for ABAP Dictionary).
2. Implement the ABAP classes in your ABAP development system (SE24 / SE80).
3. Create CDS views in the ABAP system and activate them.
4. Implement AMDP classes for high-performance aggregation if needed.
5. Create an OData service (SEGW) exposing Customer, Account, Transaction, Loan entities and map to ABAP classes.
6. Update UI5 `manifest.json` dataSources to point to the activated OData service.

Notes
- This scaffolding provides patterns and templates only. You must adapt SQL types and ABAP types to match your landscape and naming conventions.
