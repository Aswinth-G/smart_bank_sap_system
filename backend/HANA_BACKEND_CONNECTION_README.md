# HANA Backend Connection Guide

This short guide explains how to connect the backend to SAP HANA, what to prepare in HANA, and how to use it with an ABAP-based backend.

## 1. What you need first

- A SAP HANA database system or ABAP on HANA system.
- A HANA user / schema with enough rights to create tables and read data.
- Access to SAP GUI or HANA Studio / HANA Database Explorer.
- An ABAP development system or an existing SAP NetWeaver Gateway service for backend logic.

## 2. HANA setup steps

1. Log in to your HANA system using SAP HANA Studio, HANA Database Explorer, or SAP GUI.
2. Create or choose a schema/user for your banking data.
3. Create tables for the main entities, for example `CUSTOMER`, `ACCOUNT`, `TRANSACTION`, `LOAN`.
4. Load sample data if needed.
5. Expose the data through ABAP logic, CDS views, or OData services.

## 3. Example HANA DDL for table creation

```sql
CREATE COLUMN TABLE "BANK"."CUSTOMER" (
  CUSTOMER_ID INTEGER PRIMARY KEY,
  NAME NVARCHAR(100),
  EMAIL NVARCHAR(200),
  COUNTRY NVARCHAR(50)
);

CREATE COLUMN TABLE "BANK"."ACCOUNT" (
  ACCOUNT_ID INTEGER PRIMARY KEY,
  CUSTOMER_ID INTEGER,
  BALANCE DECIMAL(15,2),
  CURRENCY NVARCHAR(10),
  CREATED_AT TIMESTAMP,
  FOREIGN KEY (CUSTOMER_ID) REFERENCES "BANK"."CUSTOMER"(CUSTOMER_ID)
);

CREATE COLUMN TABLE "BANK"."TRANSACTION" (
  TXN_ID INTEGER PRIMARY KEY,
  ACCOUNT_ID INTEGER,
  AMOUNT DECIMAL(15,2),
  TXN_DATE DATE,
  DESCRIPTION NVARCHAR(200),
  FOREIGN KEY (ACCOUNT_ID) REFERENCES "BANK"."ACCOUNT"(ACCOUNT_ID)
);
```

## 4. ABAP backend connection approach

In an ABAP-on-HANA system, the backend does not need a separate database connection string. ABAP Open SQL, CDS, or AMDP automatically talk to the HANA database behind the SAP system.

### ABAP example using Open SQL

```abap
CLASS zcl_bank_service DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    CLASS-METHODS get_customer_list
      RETURNING VALUE(rt_customers) TYPE TABLE OF zbank_customer.
ENDCLASS.

CLASS zcl_bank_service IMPLEMENTATION.
  METHOD get_customer_list.
    SELECT customer_id name email country
      FROM zbank_customer
      INTO TABLE rt_customers.
  ENDMETHOD.
ENDCLASS.
```

### ABAP example using CDS

```abap
@AbapCatalog.sqlViewName: 'ZV_CUST_LIST'
@AccessControl.authorizationCheck: #NOT_REQUIRED
define view ZCDS_CUSTOMER
  as select from zbank_customer {
    key customer_id,
    name,
    email,
    country
  }
```

## 5. Expose the backend via OData for UI5

1. Create a SEGW project or use a published OData service in the ABAP system.
2. Map entity sets to methods or CDS views.
3. Activate the service and note its service URL.
4. In `webapp/manifest.json`, set the `mainService` URI to your OData endpoint.

Example UI5 model setup in `Component.js`:

```js
sap.ui.define([
  "sap/ui/core/UIComponent",
  "sap/ui/model/odata/v2/ODataModel"
], function(UIComponent, ODataModel) {
  return UIComponent.extend("sap.ui.demo.bank.Component", {
    init: function() {
      UIComponent.prototype.init.apply(this, arguments);
      var oModel = new ODataModel("/sap/opu/odata/sap/ZBANK_ODATA_SRV/");
      this.setModel(oModel);
    }
  });
});
```

## 6. Interview-friendly summary

- If you have a HANA account, first connect with HANA Studio or HANA Database Explorer.
- Create the required tables and load sample banking data.
- In ABAP-on-HANA, implement backend logic using Open SQL, CDS views, or AMDP.
- Expose the data through an OData service for the UI5 frontend.
- In the frontend, use `sap.ui.model.odata.v2.ODataModel` with the service URL.

## 7. Key activities to mention

- HANA system setup and schema/user creation.
- Table creation and data modeling in HANA.
- ABAP/backend implementation of service methods.
- CDS or SQL views if using analytics.
- OData service creation and activation.
- UI5 integration using `manifest.json` and `ODataModel`.

## 8. Important note

If your project is ABAP-based, the HANA database connection is handled by SAP NetWeaver. You only need to build the ABAP service and expose it – the ABAP runtime manages the DB connection.
