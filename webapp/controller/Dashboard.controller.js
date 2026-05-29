sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {

    "use strict";

    return Controller.extend("bank.controller.Dashboard", {

        onDeposit: function () {
            this.processTransaction("Deposit");
        },

        onWithdraw: function () {
            this.processTransaction("Withdraw");
        },

        processTransaction: function (sType) {
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            var sAccountId = oView.byId("accountId").getValue();
            var sName = oView.byId("customerName").getValue();
            var fAmount = parseFloat(oView.byId("transactionAmount").getValue());

            if (!sAccountId || !sName || isNaN(fAmount)) {
                MessageToast.show("Enter all required fields");
                return;
            }

            var aAccounts = oModel.getProperty("/accounts");
            var oAccount = aAccounts.find(function (oEntry) {
                return oEntry.account_id === sAccountId && oEntry.customer_name === sName;
            });

            if (!oAccount) {
                MessageToast.show("Account not found for the entered Customer and Account ID");
                return;
            }

            var fBalance = parseFloat(oAccount.balance);

            if (sType === "Deposit") {
                fBalance += fAmount;
            } else {
                if (fAmount > fBalance) {
                    MessageToast.show("Insufficient balance");
                    return;
                }
                fBalance -= fAmount;
            }

            oAccount.balance = fBalance.toFixed(2);
            oModel.setProperty("/accounts", aAccounts);
            oView.byId("customerBalance").setValue(fBalance.toFixed(2));

            var aTransactions = oModel.getProperty("/transactions");
            aTransactions.unshift({
                accountId: sAccountId,
                name: sName,
                type: sType,
                amount: fAmount.toFixed(2),
                balance: fBalance.toFixed(2)
            });

            var fTotalDeposits = parseFloat(oModel.getProperty("/totalDeposits"));
            var fTotalWithdrawals = parseFloat(oModel.getProperty("/totalWithdrawals"));

            if (sType === "Deposit") {
                fTotalDeposits += fAmount;
            } else {
                fTotalWithdrawals += fAmount;
            }

            oModel.setProperty("/totalDeposits", fTotalDeposits.toFixed(2));
            oModel.setProperty("/totalWithdrawals", fTotalWithdrawals.toFixed(2));
            oModel.setProperty("/cashFlow", (fTotalDeposits - fTotalWithdrawals).toFixed(2));
            oModel.setProperty("/transactions", aTransactions);

            MessageToast.show(sType + " successful");
            oView.byId("transactionAmount").setValue("");
            // persist model locally
            try { this.getOwnerComponent().saveModel(); } catch (e) {}
        }

        ,

        onAllocateToDept: function () {
            this._processDepartmentTransfer("ALLOCATE");
        },

        onCollectFromDept: function () {
            this._processDepartmentTransfer("COLLECT");
        },

        _processDepartmentTransfer: function (sAction) {
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            var sDeptId = oView.byId("deptSelect").getSelectedKey();
            var fAmount = parseFloat(oView.byId("deptAmount").getValue());

            if (!sDeptId || isNaN(fAmount) || fAmount <= 0) {
                MessageToast.show("Select department and enter a valid amount");
                return;
            }

            var aDepts = oModel.getProperty("/departments");
            var oDept = aDepts.find(function (d) { return d.dept_id === sDeptId; });

            if (!oDept) {
                MessageToast.show("Department not found");
                return;
            }

            var fBank = parseFloat(oModel.getProperty("/bankBalance"));

            if (sAction === "ALLOCATE") {
                // Bank -> Dept
                if (fAmount > fBank) {
                    MessageToast.show("Insufficient bank balance");
                    return;
                }
                fBank -= fAmount;
                oDept.balance = parseFloat(oDept.balance) + fAmount;

                // record as withdrawal from bank
                var fTotalWithdrawals = parseFloat(oModel.getProperty("/totalWithdrawals")) || 0;
                fTotalWithdrawals += fAmount;
                oModel.setProperty("/totalWithdrawals", fTotalWithdrawals.toFixed(2));

                this._pushTransaction({
                    accountId: "BANK",
                    name: "Allocation to " + oDept.name,
                    type: "Allocate",
                    amount: fAmount.toFixed(2),
                    balance: fBank.toFixed(2),
                    deptId: oDept.dept_id
                });

            } else {
                // COLLECT: Dept -> Bank
                if (fAmount > parseFloat(oDept.balance)) {
                    MessageToast.show("Department has insufficient funds");
                    return;
                }
                oDept.balance = parseFloat(oDept.balance) - fAmount;
                fBank += fAmount;

                var fTotalDeposits = parseFloat(oModel.getProperty("/totalDeposits")) || 0;
                fTotalDeposits += fAmount;
                oModel.setProperty("/totalDeposits", fTotalDeposits.toFixed(2));

                this._pushTransaction({
                    accountId: "BANK",
                    name: "Collection from " + oDept.name,
                    type: "Collect",
                    amount: fAmount.toFixed(2),
                    balance: fBank.toFixed(2),
                    deptId: oDept.dept_id
                });
            }

            oModel.setProperty("/bankBalance", fBank.toFixed(2));
            oModel.setProperty("/departments", aDepts);
            // update cashFlow
            var fDeposits = parseFloat(oModel.getProperty("/totalDeposits")) || 0;
            var fWithdrawals = parseFloat(oModel.getProperty("/totalWithdrawals")) || 0;
            oModel.setProperty("/cashFlow", (fDeposits - fWithdrawals).toFixed(2));

            MessageToast.show((sAction === "ALLOCATE" ? "Allocated " : "Collected ") + "₹ " + fAmount.toFixed(2));
            oView.byId("deptAmount").setValue("");
            // persist model locally
            try { this.getOwnerComponent().saveModel(); } catch (e) {}
        },

        _pushTransaction: function (oTx) {
            var oModel = this.getOwnerComponent().getModel();
            var aTransactions = oModel.getProperty("/transactions") || [];
            aTransactions.unshift(oTx);
            oModel.setProperty("/transactions", aTransactions);
            try { this.getOwnerComponent().saveModel(); } catch (e) {}
        }

    });

});