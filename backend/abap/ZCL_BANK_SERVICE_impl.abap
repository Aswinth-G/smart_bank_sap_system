*&---------------------------------------------------------------------*
*& Class ZCL_BANK_SERVICE
*& Implementation with Open SQL (template)
*& This backend class lives in backend/abap and contains the core
*& business logic for the banking app: customers, accounts, deposits,
*& withdrawals and loan approval. The UI5 frontend in webapp uses an
*& OData/Gateway service to call these methods.
*&---------------------------------------------------------------------*
CLASS zcl_bank_service DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.

  PUBLIC SECTION.
    METHODS:
      create_customer
        IMPORTING iv_name TYPE string
                  iv_phone TYPE string
                  iv_email TYPE string
                  iv_address TYPE string
        RETURNING value(rv_customer_id) TYPE string,



      create_account
        IMPORTING iv_customer_id TYPE string
                  iv_account_type TYPE string
                  iv_initial_deposit TYPE p DECIMALS 2
        RETURNING value(rv_account_id) TYPE string,



      deposit_money
        IMPORTING iv_account_id TYPE string
                  iv_amount TYPE p DECIMALS 2,

      withdraw_money
        IMPORTING iv_account_id TYPE string
                  iv_amount TYPE p DECIMALS 2,



      apply_loan
        IMPORTING iv_customer_id TYPE string
                  iv_amount TYPE p DECIMALS 2
                  iv_interest_rate TYPE p DECIMALS 2
        RETURNING value(rv_loan_id) TYPE string,

      approve_loan
        IMPORTING iv_loan_id TYPE string
                  iv_approved_by TYPE string.
ENDCLASS.





CLASS zcl_bank_service IMPLEMENTATION.

  METHOD create_customer.
    " Create a new customer record in backend table ZBANK_CUSTOMER.
    " In a real system we would use a database sequence or GUID for user IDs.
    rv_customer_id = |C{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.

    TRY.
        INSERT VALUE zbank_customer( customer_id = rv_customer_id
                                     name = iv_name
                                     phone = iv_phone
                                     email = iv_email
                                     address = iv_address
                                     created_at = sy-datum )
          INTO zbank_customer.
        COMMIT WORK.
      CATCH cx_root INTO DATA(lx).
        " If insert fails, return empty customer id so the caller knows it failed.
        rv_customer_id = '';
    ENDTRY.
  ENDMETHOD.





  METHOD create_account.
    " Create a new account record in backend table ZBANK_ACCOUNT.
    " The UI layer can call this method to open a new account for a customer.
    rv_account_id = |A{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.
    TRY.
        INSERT VALUE zbank_account( account_id = rv_account_id
                                    customer_id = iv_customer_id
                                    account_type = iv_account_type
                                    balance = iv_initial_deposit
                                    status = 'Active'
                                    created_at = sy-datum )
          INTO zbank_account.





        " Add the first transaction entry when the customer deposits money at account creation.
        IF iv_initial_deposit > 0.
          DATA(lv_txid) = |T{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.
          INSERT VALUE zbank_transaction( transaction_id = lv_txid
                                           account_id = rv_account_id
                                           type = 'Deposit'
                                           amount = iv_initial_deposit
                                           currency = 'INR'
                                           created_at = sy-datum
                                           reference = 'Initial deposit')
            INTO zbank_transaction.
        ENDIF.

        COMMIT WORK.
      CATCH cx_root INTO DATA(lx).
        " If account creation fails, return empty account id.
        rv_account_id = ''.
    ENDTRY.
  ENDMETHOD.





  METHOD deposit_money.
    " Increase the account balance and add a deposit transaction.
    DATA(lv_amount) = iv_amount.

    " Read the account record from the backend table.
    SELECT SINGLE * FROM zbank_account
      INTO @DATA(ls_account)
      WHERE account_id = @iv_account_id.

    IF sy-subrc <> 0.
      " Account not found, so do nothing.
      RETURN.
    ENDIF.




    " Update the account balance.
    ls_account-balance = ls_account-balance + lv_amount.
    UPDATE zbank_account SET balance = @ls_account-balance
      WHERE account_id = @iv_account_id.

    " Add a transaction log for the deposit.
    DATA(lv_txid) = |T{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.
    INSERT VALUE zbank_transaction( transaction_id = lv_txid
                                     account_id = iv_account_id
                                     type = 'Deposit'
                                     amount = lv_amount
                                     currency = 'INR'
                                     created_at = sy-datum
                                     reference = '' )
      INTO zbank_transaction.

    COMMIT WORK.
  ENDMETHOD.





  METHOD withdraw_money.
    " Decrease the account balance and record a withdrawal transaction.
    DATA(lv_amount) = iv_amount.
    SELECT SINGLE * FROM zbank_account
      INTO @DATA(ls_account)
      WHERE account_id = @iv_account_id.

    IF sy-subrc <> 0.
      " Account not found.
      RETURN.
    ENDIF.

    IF ls_account-balance < lv_amount.
      " Not enough balance, so do not withdraw.
      RETURN.
    ENDIF.






    ls_account-balance = ls_account-balance - lv_amount.
    UPDATE zbank_account SET balance = @ls_account-balance
      WHERE account_id = @iv_account_id.

    " Store the withdrawal event in the transaction table.
    DATA(lv_txid) = |T{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.
    INSERT VALUE zbank_transaction( transaction_id = lv_txid
                                     account_id = iv_account_id
                                     type = 'Withdraw'
                                     amount = lv_amount
                                     currency = 'INR'
                                     created_at = sy-datum
                                     reference = '' )
      INTO zbank_transaction.

    COMMIT WORK.
  ENDMETHOD.






  METHOD apply_loan.
    " Create a loan application record in ZBANK_LOAN with Pending status.
    rv_loan_id = |L{ sy-datum+6(2) }{ sy-uzeit+0(6) }|.
    TRY.
        INSERT VALUE zbank_loan( loan_id = rv_loan_id
                                 customer_id = iv_customer_id
                                 loan_amount = iv_amount
                                 interest_rate = iv_interest_rate
                                 status = 'Pending'
                                 created_at = sy-datum )
          INTO zbank_loan.
        COMMIT WORK.
      CATCH cx_root INTO DATA(lx).
        " If insert fails, return empty loan id.
        rv_loan_id = ''.
    ENDTRY.
  ENDMETHOD.




  

  METHOD approve_loan.
    " Approve a loan application and save who approved it.
    UPDATE zbank_loan SET status = 'Approved', approved_by = @iv_approved_by
      WHERE loan_id = @iv_loan_id.
    COMMIT WORK.
  ENDMETHOD.

ENDCLASS.
