sap.ui.define([
    "sap/ui/core/UIComponent",
    "./model/models"
], function (UIComponent, models) {

    "use strict";

    // This file is part of the frontend app in webapp/.
    // The backend business logic is implemented separately in backend/abap.
    // The frontend model here only holds UI state and local persistence for demo.
    return UIComponent.extend("bank.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);

            // create model from model factory
            var oAppModel = models.createAppModel();

            // load persisted data from localStorage if available (dev only)
            try {
                var s = window.localStorage.getItem("bankAppData");
                if (s) {
                    var oData = JSON.parse(s);
                    oAppModel.setData(oData);
                }
            } catch (e) {
                // ignore parse errors
                /* eslint-disable no-console */
                console.warn("Failed to load persisted model", e);
            }

            this.setModel(oAppModel);

            // expose a save helper on the component to persist model state
            this.saveModel = function () {
                try {
                    var o = this.getModel().getData();
                    window.localStorage.setItem("bankAppData", JSON.stringify(o));
                } catch (e) {
                    console.warn("Failed to save model", e);
                }
            }.bind(this);

            // persist on page unload
            window.addEventListener("beforeunload", this.saveModel);
        }

    });

});