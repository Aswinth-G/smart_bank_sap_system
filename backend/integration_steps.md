Frontend -- Backend Integration Steps

1. After activating the OData service, update `webapp/manifest.json` dataSources to point to the service:

{
  "sap.app": {
    "dataSources": {
      "mainService": {
        "uri": "/sap/opu/odata/sap/ZBANK_ODATA_SRV/",
        "type": "OData"
      }
    }
  }
}

2. Replace JSONModel usage with ODataModel for production flows. Example in `Component.js`:

var oModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZBANK_ODATA_SRV/");
this.setModel(oModel);

3. For transactional operations (deposit/withdraw), call OData create or function imports that call the ABAP `ZCL_BANK_SERVICE` methods.
4. Add error handling, optimistic locking (ETag), and batch operations for atomic posting.
5. Test flows end-to-end in gateway client and UI.
