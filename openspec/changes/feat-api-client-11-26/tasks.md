# Tasks

## 1. Client
- [x] 1.1 Session token store (sessionStorage) with 401 notification
- [x] 1.2 HTTP client implementing `Api`: auth, users, apps, security, settings
- [x] 1.3 Map API errors (`INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `VALIDATION_ERROR`, ...) to `ApiError`
- [x] 1.4 Dev proxy `/api` to the API; choose HTTP or mock by env

## 2. Features
- [x] 2.1 Types: apps by ID, `redirectUri`, token result without user
- [x] 2.2 Users: app names from the apps list, token log for masked values
- [x] 2.3 Login: end-user sign-in by client ID, message from the API
- [x] 2.4 Session: end on 401 with a toast

## 3. Checks
- [x] 3.1 Unit tests for error mapping and request shapes (fetch mocked)
- [x] 3.2 Existing tests pass on the mock
- [x] 3.3 Live check against the running API (admin sign-in, users, apps, security, settings)
