@AbapCatalog.sqlViewName: 'ZV_CASHFLOW'
@EndUserText.label: 'Cash Flow Dashboard'
define view ZCDS_CASHFLOW as select from zbank_transaction
{
    TYPE,
    sum( AMOUNT ) as TOTAL_AMOUNT
}
group by TYPE
