sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {

    "use strict";

    return Controller.extend("bank.controller.Loan", {

        onInit: function () {

            var oData = {
                loans: []
            };

            var oModel = new JSONModel(oData);

            this.getView().setModel(oModel);

        },

        onCalculateEMI: function () {

            var oView = this.getView();

            var P = parseFloat(
                oView.byId("loanAmount").getValue()
            );

            var annualRate = parseFloat(
                oView.byId("interestRate").getValue()
            );

            var years = parseFloat(
                oView.byId("loanYears").getValue()
            );

            if (isNaN(P) || isNaN(annualRate) || isNaN(years)) {

                MessageToast.show("Enter all loan details");

                return;

            }

            var R = annualRate / 12 / 100;

            var N = years * 12;

            var EMI =
                (P * R * Math.pow(1 + R, N)) /
                (Math.pow(1 + R, N) - 1);

            EMI = EMI.toFixed(2);

            this.currentEMI = EMI;

            oView.byId("emiResult")
                .setText("Monthly EMI: ₹ " + EMI);

        },

        onApproveLoan: function () {

            var oView = this.getView();

            var customer =
                oView.byId("loanCustomer").getValue();

            var amount =
                oView.byId("loanAmount").getValue();

            if (!customer || !amount || !this.currentEMI) {

                MessageToast.show(
                    "Calculate EMI First"
                );

                return;

            }

            var oLoan = {
                customer: customer,
                amount: amount,
                emi: this.currentEMI,
                status: "Approved"
            };

            var oModel =
                this.getView().getModel();

            var aLoans =
                oModel.getProperty("/loans");

            aLoans.push(oLoan);

            oModel.setProperty(
                "/loans",
                aLoans
            );

            MessageToast.show(
                "Loan Approved Successfully"
            );

        }

    });

});