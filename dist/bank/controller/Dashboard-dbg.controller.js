sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {

    "use strict";

    return Controller.extend("bank.controller.Dashboard", {

        onInit: function () {

          var oData = {

    transactions: [],

    totalDeposits: 0,

    totalWithdrawals: 0,

    cashFlow: 0

};

            var oModel = new JSONModel(oData);

            this.getView().setModel(oModel);

        },

        onDeposit: function () {

            this.processTransaction("Deposit");

        },

        onWithdraw: function () {

            this.processTransaction("Withdraw");

        },

        processTransaction: function (sType) {

            var oView = this.getView();

            var sName = oView.byId("customerName").getValue();

            var fBalance = parseFloat(
                oView.byId("customerBalance").getValue()
            );

            var fAmount = parseFloat(
                oView.byId("transactionAmount").getValue()
            );

            if (!sName || isNaN(fBalance) || isNaN(fAmount)) {

                MessageToast.show("Enter all fields");

                return;

            }

            if (sType === "Deposit") {

                fBalance += fAmount;

            } else {

                if (fAmount > fBalance) {

                    MessageToast.show("Insufficient Balance");

                    return;

                }

                fBalance -= fAmount;

            }

            oView.byId("customerBalance").setValue(fBalance);

            var oTransaction = {
                name: sName,
                type: sType,
                amount: fAmount,
                balance: fBalance
            };

            var oModel = this.getView().getModel();

            var aTransactions =
                oModel.getProperty("/transactions");

            aTransactions.push(oTransaction);

            var fTotalDeposits =
    oModel.getProperty("/totalDeposits");

var fTotalWithdrawals =
    oModel.getProperty("/totalWithdrawals");

if (sType === "Deposit") {

    fTotalDeposits += fAmount;

} else {

    fTotalWithdrawals += fAmount;

}

var fCashFlow =
    fTotalDeposits - fTotalWithdrawals;

oModel.setProperty(
    "/totalDeposits",
    fTotalDeposits
);

oModel.setProperty(
    "/totalWithdrawals",
    fTotalWithdrawals
);

oModel.setProperty(
    "/cashFlow",
    fCashFlow
);

            oModel.setProperty(
                "/transactions",
                aTransactions
            );

            MessageToast.show(
                sType + " Successful"
            );

            oView.byId("transactionAmount").setValue("");

        }

    });

});