# Common flows and where they dead-end

Walk each step as the user: "if this, then this, then what would they want to see?". The dead ends below are the ones most often left undrawn.

| Flow | Steps to walk | Usual dead ends |
|---|---|---|
| Sign-up | landing, form, verify email, first run | verify link expired; email never arrives (resend?); already have an account; signed up with Google before; what the empty product looks like on day one |
| Login | form, success, where it lands | wrong password; forgot password; locked out; deep link lost after login (they should land where they were going); signed in on another device |
| Password reset | request, email, new password, done | link expired or used; new password rejected (show the rules first); what happens to other sessions |
| Invite a teammate | invite, email, accept, first run | invite expired; invited email differs from the signed-in one; already a member; seat limit reached |
| Checkout | cart, details, pay, confirm | card declined; item out of stock mid-checkout; back button after paying; receipt; refresh on the confirm page |
| Search and filter | type, results, refine, open, back | no results (suggest, clear filters); filters lost on back; too many results; slow results |
| Form submit (contact, booking, enquiry) | fill, submit, confirm | validation errors; server error (keep what they typed); success says what happens next and when |
| Upload | pick, upload, process, done | too big, wrong type, failed halfway, duplicate name, processing takes minutes (can they leave?) |
| Create, edit, delete | create, list, detail, edit, delete | unsaved changes on leave; delete with no undo; deleted item opened from an old link; two people editing |
| Settings and billing | open, change, save | plan downgrade limits; payment method expired; cancel flow and what they keep |
| Onboarding | each step, skip, finish | skip and come back later; closed the tab mid-way; done, then what |
| Notifications and email links | click, land | link to something deleted or with no access; signed out when clicking |
| Marketing to product (login, sign-up as a transition) | site CTA, auth screen, product | which brand feel the auth screen carries; returning user sent to sign-up instead of login; mobile keyboard covering the button |

Every step needs: what the user sees, what they can do next, and how they get back. A step with no "next" is red. A step whose "next" is only the browser's back button is yellow.
