Advanced CDS and AMDP guidance

1) Activate CDS views in ABAP:
   - Use ADT (Eclipse/ADT) to create new CDS view with annotation annotations.
   - Expose view to OData by adding @OData.publish: true (for simple exposure in gateway).

2) Example CDS with annotations:

@AbapCatalog.sqlViewName: 'ZV_CASHFLOW'
@EndUserText.label: 'Cash Flow Dashboard'
@OData.publish: true
define view ZCDS_CASHFLOW as select from zbank_transaction
{
    type,
    sum( amount ) as total_amount
}
group by type

3) AMDP example (SQLScript) for monthly sums

CLASS zcl_amdp_finance IMPLEMENTATION.
  METHOD get_monthly_sums BY DATABASE FUNCTION FOR HDB LANGUAGE SQLSCRIPT OPTIONS READ-ONLY.
    -- SQLScript body (example)
    result =
      SELECT to_char(created_at, 'YYYY-MM') as month,
             sum(amount) as total_amount
      FROM zbank_transaction
      WHERE created_at >= :p_start AND created_at < :p_end
      GROUP BY to_char(created_at, 'YYYY-MM');
  ENDMETHOD.
ENDCLASS.

Notes:
- AMDPs run inside HANA and are suitable for heavy aggregation.
- Use CDS for semantic models and exposure to analytical tools and Fiori elements.
