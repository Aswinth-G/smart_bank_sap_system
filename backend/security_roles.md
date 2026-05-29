Security & Role Recommendations

- Define business roles for application users in PFCG, examples:
  - ZBANK_EMPLOYEE: Create customer, open account, deposit/withdraw
  - ZBANK_MANAGER: Loan approval, override limits
  - ZBANK_ADMIN: Full CRUD and system configuration

- Use SAML/SSO via SAP Identity Provider or SAP Cloud Identity for authentication.
- Protect OData services with role checks in DPC_EXT where necessary.
- Use field-level checks for sensitive data (PII) and audit logging for financial actions.

Authorization objects (examples):
- ZBANK_AUTH_TRAN (for transaction posting)
- ZBANK_AUTH_LOAN (for loan approval)

Also implement logging and change history via saved transaction records and audit tables.
