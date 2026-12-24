## ADDED Requirements

### Requirement: Edit upstream proxy endpoints in place
The dashboard SHALL allow users with security write permission and the existing step-up check to update an endpoint by ID. The update MUST retain its ID, active state, pool memberships and account bindings. The API MUST NOT return the password.

#### Scenario: Rename without rotating credentials
- **WHEN** the operator saves a name change and omits the password
- **THEN** the stored password and routing relationships remain unchanged

#### Scenario: Protect a stored credential
- **WHEN** an operator changes scheme, host, port or username while omitting an existing password
- **THEN** the server rejects the edit without writing changes
- **AND** the form requests a replacement password or an explicit clear

#### Scenario: Rotate or remove credentials
- **WHEN** the operator submits a new password or explicitly sends null to clear it
- **THEN** the server stores only encrypted password material or removes it
- **AND** the route cache is invalidated after the transaction commits
- **AND** the dashboard discards the previous endpoint test result
