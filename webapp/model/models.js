sap.ui.define([
    "sap/ui/model/json/JSONModel"
], function (JSONModel) {

    "use strict";

    return {

        createAppModel: function () {
            return new JSONModel({
                // Central bank balance (e.g. 1 Crore = 10,000,000)
                bankBalance: 10000000.00,

                // Departments with individual balances
                departments: [
                    { dept_id: "D001", name: "Retail Banking", balance: 2500000.00 },
                    { dept_id: "D002", name: "Corporate Banking", balance: 3000000.00 },
                    { dept_id: "D003", name: "Treasury", balance: 1500000.00 },
                    { dept_id: "D004", name: "Operations", balance: 500000.00 }
                ],

                customers: [
                    {
                        customer_id: "C0001",
                        name: "John Doe",
                        phone: "9876543210",
                        email: "john@example.com",
                        address: "123 Main Street"
                    }
                ],
                accounts: [
                    {
                        account_id: "A0001",
                        customer_id: "C0001",
                        customer_name: "John Doe",
                        account_type: "Savings",
                        balance: "5000.00",
                        status: "Active"
                    }
                ],

                // Global transaction ledger capturing department & bank flows
                transactions: [],

                loans: [],
                totalDeposits: 0,
                totalWithdrawals: 0,
                cashFlow: 0
            });
        }

    };

});