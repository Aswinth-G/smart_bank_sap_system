CLASS zcl_amdp_finance DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.
    CLASS-METHODS get_monthly_sums
      IMPORTING iv_year TYPE i
      RETURNING value(rt_result) TYPE TABLE OF abap_struct.
ENDCLASS.

CLASS zcl_amdp_finance IMPLEMENTATION.
  METHOD get_monthly_sums BY DATABASE FUNCTION FOR HDB LANGUAGE SQLSCRIPT OPTIONS READ-ONLY.
    -- SQLScript implementation goes here to compute monthly aggregates
  ENDMETHOD.
ENDCLASS.
