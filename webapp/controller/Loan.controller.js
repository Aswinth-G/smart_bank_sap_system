sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {

    "use strict";

    return Controller.extend("bank.controller.Loan", {

        onCalculateEMI: function () {
            var oView = this.getView();
            var P = parseFloat(oView.byId("loanAmount").getValue());
            var annualRate = parseFloat(oView.byId("interestRate").getValue());
            var years = parseFloat(oView.byId("loanYears").getValue());

            if (isNaN(P) || isNaN(annualRate) || isNaN(years)) {
                MessageToast.show("Enter all loan details");
                return;
            }

            var R = annualRate / 12 / 100;
            var N = years * 12;
            var EMI = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
            EMI = EMI.toFixed(2);
            this.currentEMI = EMI;

            oView.byId("emiResult").setText("Monthly EMI: ₹ " + EMI);
        },

        onApproveLoan: function () {
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            var customer = oView.byId("loanCustomer").getValue();
            var amount = parseFloat(oView.byId("loanAmount").getValue());

            if (!customer || isNaN(amount) || !this.currentEMI) {
                MessageToast.show("Calculate EMI first");
                return;
            }

            var aCustomers = oModel.getProperty("/customers");
            var oCustomer = aCustomers.find(function (oEntry) {
                return oEntry.name === customer;
            });

            if (!oCustomer) {
                MessageToast.show("Customer not found. Create customer first.");
                return;
            }

            var oLoan = {
                customer: customer,
                amount: amount.toFixed(2),
                emi: this.currentEMI,
                status: "Approved"
            };

            var aLoans = oModel.getProperty("/loans");
            aLoans.unshift(oLoan);
            oModel.setProperty("/loans", aLoans);

            MessageToast.show("Loan approved successfully");
                // persist model locally
                try { this.getOwnerComponent().saveModel(); } catch (e) {}
            oView.byId("loanCustomer").setValue("");
            oView.byId("loanAmount").setValue("");
            oView.byId("interestRate").setValue("");
            oView.byId("loanYears").setValue("");
            oView.byId("emiResult").setText("");
            this.currentEMI = null;
        }

    });

});