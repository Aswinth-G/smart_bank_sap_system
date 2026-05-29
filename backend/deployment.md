Activation & Deployment Checklist (ABAP/HANA)

1) Create / Activate DDIC tables
   - Use SE11 to create the Z* tables in ABAP Dictionary (or create HANA tables and replicate to ABAP).
   - Ensure types match (DEC with decimals, TIMESTAMP, NVARCHAR lengths).

2) Upload HANA artifacts
   - Run `backend/hana_tables.sql` in HANA Studio or Web IDE if using native HANA schema.

3) Implement ABAP class
   - Create `ZCL_BANK_SERVICE` in SE24 and paste the implementation from `backend/abap/ZCL_BANK_SERVICE_impl.abap`.
   - Adjust types to match DDIC.

4) Create CDS views
   - Use ADT to create CDS and activate.

5) Create OData service (SEGW)
   - Create project, import DDIC structures or manual properties, generate runtime artifacts.
   - Implement DPC_EXT methods to call `ZCL_BANK_SERVICE`.
   - Register service in `/IWFND/MAINT_SERVICE`.

6) Roles & Authorization
   - Create PFCG roles (ZBANK_EMPLOYEE, ZBANK_MANAGER, ZBANK_ADMIN) and assign to test users.

7) Testing
   - Test OData endpoints with Gateway client.
   - Test UI5 integration by updating `manifest.json` to use the new OData endpoint.

8) Transport
   - Include DDIC, classes, CDS views and SEGW project in proper transport requests.
