# Privacy Policy for English Fixer

**Last Updated:** November 2026

English Fixer is a browser extension that corrects grammar, spelling, punctuation, and tone for text submitted or highlighted by the user.

## Data We Process
- **User-Submitted or Highlighted Text:** When you click the extension icon or use the keyboard shortcut, the extension reads only the text you explicitly highlight or type into the popup and sends it via HTTPS to our backend server (`https://english-fixer.onrender.com`) for grammar correction.
- **Third-Party Processing:** To generate corrections, your submitted text is processed using the Google Gemini API (or LanguageTool API as a fallback).

## Data Storage & Retention
- We do **not** collect personally identifiable information, browsing history, passwords, or background activity.
- We do **not** store user text in any permanent database. The backend temporarily caches recent `(text, tone)` pairs in server memory solely to speed up repeated requests; this cache is automatically cleared periodically and on server restarts.
- Local preferences (such as Light/Dark theme) are stored locally in your browser.

## Data Sharing
- We do **not** sell, rent, or transfer user data to third parties for advertising, profiling, or any purpose unrelated to correcting your text.

## Contact
If you have any questions about this Privacy Policy, please open an issue on the [English Fixer GitHub repository](https://github.com/Santhosh-eadhala-24/English-Fixer).
