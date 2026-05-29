SEGW (DPC_EXT) example snippets

When you generate the OData service in SEGW, implement the server logic in DPC_EXT methods.

Example: CREATE_ENTITY for Customer (pseudo-code)

METHOD customers_create_entity.
  DATA(ls_data) = io_data_provider->read_entry_data( ).
  " Map to ABAP types and call ZCL_BANK_SERVICE=>CREATE_CUSTOMER
  DATA(lv_id) = zcl_bank_service=>create_customer( iv_name = ls_data-name
                                                    iv_phone = ls_data-phone
                                                    iv_email = ls_data-email
                                                    iv_address = ls_data-address ).

  " Read the created record and set response
  SELECT SINGLE * FROM zbank_customer INTO @ls_result WHERE customer_id = @lv_id.
  copy_data_to_ref( EXPORTING is_data = ls_result receiving ro_data = er_entity ).
ENDMETHOD.

Example: Function Import for Deposit (pseudo-code)

METHOD deposit.
  " Parameters come from service metadata
  zcl_bank_service=>deposit_money( iv_account_id = iv_account_id iv_amount = iv_amount ).
  " set HTTP 204 or return updated account entity
ENDMETHOD.

Notes:
- Use proper error handling (RAISE/TRY CATCH) and return OData errors via cx_web_service.
- Use ETags or concurrency checks where necessary.
- For batch operations, implement queueing or locking to avoid race conditions.
