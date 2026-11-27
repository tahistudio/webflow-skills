# States by component and screen type

Tick only what applies. "Always" means every instance a user can reach needs it drawn, or a written rule ("Active uses the hover look").

## Components

| Component | States |
|---|---|
| Button (each variant and size) | default, hover, focus, active, disabled (always); loading for anything that submits; icon-only needs a visible label or tooltip |
| Link (text, nav) | default, hover, focus, active, visited where it matters; current page in nav |
| Text input, textarea | empty with placeholder or label, filled, focus, hover, disabled, read-only, error with message, success where it helps; help text; character count if limited |
| Select, combobox | closed, open, option hover and focus, selected, no options, loading options, error, disabled; long option text |
| Checkbox, radio, toggle | off, on, mixed (checkbox), focus, hover, disabled on and off, error (required) |
| Date and time picker | closed, open, today, selected, range, disabled days, error |
| File upload | empty, drag-over, uploading with progress, done, failed with retry, too big or wrong type, remove |
| Search | empty, typing, suggestions, results, no results (with a next step), loading, error |
| Card | default, hover and focus if clickable, selected, loading skeleton, missing image, long title, no description |
| Table and list | loading, empty (first use), empty (no results from a filter, with "clear filters"), one row, many rows with pagination or scroll, row hover, selected rows, bulk actions, sorting, error loading, long cell content, mobile layout |
| Tabs, segmented control | default, hover, focus, selected, disabled; overflow when too many |
| Accordion | closed, open, focus; long content |
| Modal, drawer | open, scroll inside, focus trap, close (X, Esc, outside click), destructive confirm, loading inside, error inside; mobile full screen |
| Toast, banner, alert | info, success, warning, error; with action; dismiss; stacking |
| Navigation | default, current page, hover, focus, mobile closed and open, sticky and scrolled, dropdown open, signed in and signed out |
| Avatar, user menu | image, initials fallback, no name, menu open |
| Pagination | first, middle, last page, one page only, loading |
| Progress, stepper | each step: done, current, upcoming, error; skipped |
| Chart, stat | loading, empty, no data for this period, one data point, negative values, very large numbers, error, legend overflow |
| Tooltip, popover | hover, focus (keyboard), on touch (tap), edge of screen |
| Form (whole) | empty, partly filled, submitting, success, server error, validation errors summarised at the top, session expired |

## Screens

| Screen type | States |
|---|---|
| Any data screen (dashboard, list, detail) | loading, empty first use, empty no results, partial (one widget failed), error, no permission, long content, mobile |
| Sign-up, login | empty, filled, submitting, wrong password, account not found, locked, rate limited, social login failed, email not verified, success redirect |
| Password reset | request sent (same message whether or not the email exists), link expired, link used, new password rules, success |
| Invite and accept | invite sent, pending, accepted, expired, already a member, wrong account signed in |
| Checkout and payment | cart empty, item out of stock, price changed, card declined, 3D Secure, success, receipt email |
| Settings | saved, unsaved changes warning, saving, error, destructive actions with confirm |
| Delete and archive | confirm, undo window, done, failed, what happens to linked data |
| Onboarding and first run | step 1 to n, skip, come back later, done; the empty product before setup |
| 404, 500, offline, maintenance | each with a way back (home, search, retry, status page) |
| Marketing pages | form success and error, cookie banner, newsletter success, booking embed loaded and failed |
