# Application Flow and File Roles for the SAP Banking App

This guide explains how the project is organized, when to start each step, how the code flows, and why each main file exists.

## 1. Overall architecture

The application has two main parts:

- `webapp/` — the frontend UI5 application. This is what the user sees.
- `backend/` — the backend scaffolding for ABAP and HANA. This is where database access and business logic live.

In an interview, you can explain it as:

- "The frontend is built in UI5 under `webapp/`.
- The backend is implemented as ABAP classes and HANA tables under `backend/`.
- The frontend calls the backend through an OData service exposed by SAP Gateway."

## 2. Start here: development and serve

### `package.json`

- Purpose: make it easy to start the UI5 frontend locally.
- Key part: `"start": "ui5 serve"`.

What it does:

- Runs the UI5 CLI development server.
- Serves the files from `webapp/` so you can open the app in a browser.

Interview note:

- "`package.json` is only for frontend development and local testing. It does not contain any backend database settings."

### `ui5.yaml`

- Purpose: describe the UI5 application to the UI5 toolchain.
- Key fields:
  - `specVersion: "3.0"`
  - `metadata.name: bank`
  - `type: application`

Why this file matters:

- UI5 CLI reads it to understand the project type.
- It tells UI5 that this workspace contains an application, not a library or module.
- Without it, `ui5 serve` would not know how to load the application correctly.

Interview note:

- "`ui5.yaml` is about the UI5 app configuration, not the backend database."

## 3. Frontend flow

### `webapp/manifest.json`

- Purpose: configure the UI5 app metadata, view, dependencies, and backend service connections.
- Key sections:
  - `sap.app`: app ID, title, type.
  - `sap.ui5`: root view and library dependencies.
  - `dataSources` (not yet present) — where you add the OData backend URL.

Why this file is important:

- It defines which XML view starts first (`bank.view.App`).
- It defines which UI5 libraries the app uses (`sap.m`).
- It is the place to configure the backend service endpoint for OData.

Interview note:

- "`manifest.json` is the main app descriptor in UI5. It connects the frontend to the backend by pointing to the OData service URL."

### `webapp/Component.js`

- Purpose: bootstrap the UI5 app and set the application model.
- Current behavior in this project:
  - Creates a local JSON model from `./model/models`.
  - Loads saved demo data from `localStorage`.
  - Saves the model back to `localStorage` on page unload.

How the code flows:

1. `init()` runs when the app starts.
2. `UIComponent.prototype.init.apply(this, arguments)` initializes the UI5 component.
3. `models.createAppModel()` creates the app state model.
4. The model is stored with `this.setModel(oAppModel)`.

What to change for real backend use:

- Replace the local JSON model with an `ODataModel`.
- Example:
  ```js
  var oModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZBANK_ODATA_SRV/");
  this.setModel(oModel);
  ```

Interview note:

- "The frontend startup code in `Component.js` initializes the app model. In a production app, this is where the OData model is created and attached."

## 4. Backend flow

### `backend/README.md`

- Purpose: document the backend setup and how to connect the UI5 frontend with ABAP/HANA.
- It explains the main sequence:
  1. Run the HANA DDL script.
  2. Implement ABAP classes in SE24/SE80.
  3. Create CDS views.
  4. Create an OData service.
  5. Update `manifest.json` with the service URL.

Interview note:

- "This document is the backend handoff for frontend developers and the integration checklist for the complete app."

### `backend/integration_steps.md`

- Purpose: explain how the frontend should connect after backend activation.
- It includes the OData service URL example and the frontend OData model snippet.

Interview note:

- "This file is the bridge between backend service activation and frontend runtime configuration."

### `backend/abap/ZCL_BANK_SERVICE.abap`

- Purpose: define the ABAP service class interface.
- This is the skeleton that lists the available operations:
  - `create_customer`
  - `create_account`
  - `deposit_money`
  - `withdraw_money`
  - `apply_loan`
  - `approve_loan`

Why it exists:

- It defines the backend API contract.
- The frontend or OData service can call these methods.
- It is the starting point for implementing business logic in ABAP.

Interview note:

- "This class file defines the service operations. It is the backend API entry point for data updates and business rules."

### `backend/abap/ZCL_BANK_SERVICE_impl.abap`

- Purpose: implement the actual backend logic.
- It performs database operations using ABAP Open SQL.
- Example actions:
  - Insert a customer record.
  - Create an account and record the opening deposit.
  - Update account balances for deposit/withdraw.
  - Create and approve loans.

How it flows:

1. A frontend/OData request calls a method.
2. The ABAP method reads or writes HANA tables.
3. The method commits the work.
4. Transaction entries are stored in `ZBANK_TRANSACTION`.

Interview note:

- "This implementation file contains the real backend business logic that interacts with HANA tables."

## 5. Typical end-to-end flow

### Step 1: Prepare HANA database

- Create the banking tables in HANA or ABAP Dictionary.
- Example tables: `ZBANK_CUSTOMER`, `ZBANK_ACCOUNT`, `ZBANK_TRANSACTION`, `ZBANK_LOAN`.
- Load sample data if needed.

### Step 2: Build ABAP backend logic

- Create `ZCL_BANK_SERVICE` in SE24.
- Implement the methods in `ZCL_BANK_SERVICE_impl`.
- Ensure the code updates tables and commits transactions.

### Step 3: Expose backend as OData

- Use SEGW or RAP to expose the service.
- Map entity sets and operations to ABAP methods.
- Activate the OData service in the ABAP system.

### Step 4: Configure UI5 frontend

- Put the OData service URL in `webapp/manifest.json` under `sap.app/dataSources`.
- Change `Component.js` to create an `ODataModel` instead of local JSON.
- Use the model in views and controllers.

### Step 5: Run and test

- Use `npm start` to launch the UI5 app locally.
- Test UI actions against the activated backend service.
- Verify the data changes in HANA and ABAP tables.

## 6. Why each file matters

- `package.json` — developer convenience for starting the UI5 frontend.
- `ui5.yaml` — tells UI5 CLI this is an application and allows the project to run.
- `webapp/manifest.json` — app descriptor and backend connection point.
- `webapp/Component.js` — bootstrap and model initialization.
- `backend/README.md` — backend setup overview for the HANA/ABAP side.
- `backend/integration_steps.md` — connect frontend service settings after backend activation.
- `backend/abap/ZCL_BANK_SERVICE.abap` — backend API definition.
- `backend/abap/ZCL_BANK_SERVICE_impl.abap` — backend data logic and HANA interactions.

## 7. Short interview-ready summary

- "The project is split into frontend (`webapp`) and backend (`backend/abap`).
- `ui5.yaml` makes the UI5 CLI recognize the app, and `package.json` gives a simple `npm start` command.
- The frontend app starts from `manifest.json` and `Component.js`.
- The backend service is defined in ABAP and uses HANA tables to store customer, account, transaction, and loan data.
- The frontend should connect to the backend via OData, which is configured in `manifest.json`.
"
