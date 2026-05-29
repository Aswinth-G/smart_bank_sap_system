SEGW / OData Integration Instructions

1. Create a new project in SEGW (Transaction SEGW) called `ZBANK_ODATA`.
2. Define Entity Types and Entity Sets:
   - Customer (Key: CUSTOMER_ID)
   - Account (Key: ACCOUNT_ID)
   - Transaction (Key: TRANSACTION_ID)
   - Loan (Key: LOAN_ID)
   - Department (Key: DEPT_ID)
3. Map Entity Properties to ABAP Dictionary (DDIC) structures or manual mapping.
4. Implement Service Implementation Class:
   - Use the generated DPC_EXT (Data Provider Class) to implement CRUD operations.
   - Call `ZCL_BANK_SERVICE` methods from these methods (create, update, delete, read).
5. Register and activate the service in `/IWFND/MAINT_SERVICE`.
6. Test OData endpoints using Gateway client (/IWFND/GW_CLIENT) or via browser.
7. Update UI5 `manifest.json` dataSources to point to the service URI, e.g. `/sap/opu/odata/sap/ZBANK_ODATA_SRV/`.

Security
- Ensure proper user roles and authorization objects are assigned for OData operations.
