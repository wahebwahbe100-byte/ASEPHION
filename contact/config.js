// Configure one delivery method before launch. The endpoint takes JSON POST
// and must return a 2xx response with {"received":true} or {"success":true}.
// An email address alone opens a draft in the visitor's email application.
// Blank settings enable local drafts only. Never put secrets in this file.
window.ASEPHION_FORM = {endpoint: "", email: ""}
