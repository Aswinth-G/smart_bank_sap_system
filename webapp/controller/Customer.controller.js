sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {

    "use strict";

    return Controller.extend("bank.controller.Customer", {

        onCreateCustomer: function () {
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            var sName = oView.byId("customerName").getValue();
            var sPhone = oView.byId("customerPhone").getValue();
            var sEmail = oView.byId("customerEmail").getValue();
            var sAddress = oView.byId("customerAddress").getValue();

            if (!sName || !sPhone || !sEmail || !sAddress) {
                MessageToast.show("Please fill all customer fields");
                return;
            }

            var aCustomers = oModel.getProperty("/customers");
            var sCustomerId = "C" + String(aCustomers.length + 1).padStart(4, "0");

            aCustomers.unshift({
                customer_id: sCustomerId,
                name: sName,
                phone: sPhone,
                email: sEmail,
                address: sAddress
            });

            oModel.setProperty("/customers", aCustomers);
            MessageToast.show("Customer created successfully");

            oView.byId("customerName").setValue("");
            oView.byId("customerPhone").setValue("");
            oView.byId("customerEmail").setValue("");
            oView.byId("customerAddress").setValue("");
            // persist model locally
            try { this.getOwnerComponent().saveModel(); } catch (e) {}
        },

        onOpenAccount: function () {
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            var sName = oView.byId("customerName").getValue();
            var sAccountType = oView.byId("accountType").getSelectedKey();
            var fInitialDeposit = parseFloat(oView.byId("initialDeposit").getValue());

            if (!sName || isNaN(fInitialDeposit)) {
                MessageToast.show("Enter customer name and initial deposit");
                return;
            }

            var aCustomers = oModel.getProperty("/customers");
            var oCustomer = aCustomers.find(function (oEntry) {
                return oEntry.name === sName;
            });

            if (!oCustomer) {
                MessageToast.show("Create the customer first before opening an account");
                return;
            }

            var aAccounts = oModel.getProperty("/accounts");
            var sAccountId = "A" + String(aAccounts.length + 1).padStart(4, "0");

            aAccounts.unshift({
                account_id: sAccountId,
                customer_id: oCustomer.customer_id,
                customer_name: oCustomer.name,
                account_type: sAccountType,
                balance: fInitialDeposit.toFixed(2),
                status: "Active"
            });

            oModel.setProperty("/accounts", aAccounts);
            MessageToast.show("Account opened successfully");

            oView.byId("initialDeposit").setValue("");
            // persist model locally
            try { this.getOwnerComponent().saveModel(); } catch (e) {}
        }

    });

});