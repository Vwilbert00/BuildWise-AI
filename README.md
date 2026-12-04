# BuildWise AI

BuildWise AI is an AI-powered PC Build Advisor project. This starter uses plain HTML, CSS, and JavaScript.

Follow the Stage 3 setup below to run the site locally. Sign in to access the advisor and contact pages. Build recommendations are placeholders.

| Path | Purpose |
| --- | --- |
| `index.html` | Login and registration placeholders |
| `main.html` | PC Build Advisor placeholders |
| `contact.html` | Project and contact information |
| `style.css` | Shared styles |
| `auth.js`, `firebase.js`, `main.js` | Reserved for future functionality |
| `assets/` | Future images and other static assets |

Keep private credentials and API tokens in ignored local files. Keep secrets out of browser JavaScript and other files served to visitors.


## Codex Development History

### Stage 1

#### Development prompt

> Create the initial project structure for an AI-powered PC Build Advisor website called BuildWise AI. Use plain HTML, CSS, and JavaScript without any frontend frameworks. Create index.html for login and registration, main.html for the PC build advisor, contact.html for project and contact information, style.css, auth.js, firebase.js, main.js, README.md, .gitignore, and an assets folder. For now, only create the basic HTML structure, navigation, and placeholder content. Do not implement Firebase, Hugging Face, or advanced styling yet. Ensure private credentials, .env files, and API tokens are excluded from Git.

#### Implementation

Created three static pages with shared navigation and placeholders for account forms, the PC build advisor, and project contact information. Added minimal shared CSS, placeholder JavaScript files for future functionality, an `assets/` directory, and Git ignore rules for environment files, private credentials, and API tokens.

### Stage 2

#### Development prompt

> Improve the existing BuildWise AI website by designing a modern, professional, dark-themed user interface inspired by PC hardware and gaming websites.
>
> Use only plain HTML, CSS, and JavaScript. Do not use frontend frameworks.
>
> Update the existing files with the following requirements:
>
> **Login page (index.html):**
>
> - Create a centered login and registration interface.
> - Include email and password fields.
> - Allow users to switch between login and registration forms.
> - Include a placeholder for the future project logo.
>
> **Main page (main.html):**
>
> - Create a navigation bar with the project name, Home, About & Contact, and Logout.
> - Add a PC configuration form with the following inputs:
>   - Budget in CAD.
>   - Primary usage: Gaming, Productivity, Content Creation, or General Use.
>   - Target resolution: 1080p, 1440p, or 4K.
>   - CPU preference: AMD, Intel, or No Preference.
>   - GPU preference: NVIDIA, AMD, Intel, or No Preference.
>   - Optional additional requirements.
> - Add a Generate Build button.
> - Create a recommendations section with placeholders for CPU, GPU, motherboard, RAM, storage, power supply, cooling, case, estimated total cost, and AI explanation.
>
> **Contact page (contact.html):**
>
> - Explain the purpose of BuildWise AI.
> - Include a contact information placeholder.
> - Include a disclaimer that AI recommendations and estimated prices may not always be accurate.
>
> **Styling (style.css):**
>
> - Use a modern dark background with blue accents.
> - Use consistent typography, spacing, cards, buttons, and form inputs.
> - Make all three pages responsive.
> - Include hover and focus effects.
> - Keep the design clean and professional.
>
> Implement only the user interface and basic interface interactions at this stage. Do not implement Firebase Authentication, Firestore, Hugging Face integration, or fake AI-generated results yet.
>
> Preserve the existing project structure and .gitignore.
>
> Update README.md with this development prompt and a brief explanation of what was implemented under Stage 2 of the Codex Development History. Preserve all previous documentation.

#### Implementation

Added a responsive dark theme with blue accents, switchable login and registration forms, a PC configuration form, and a recommendations panel with pending values. The account and build forms use browser validation and show preview messages on submission. Logout returns to the account page. The About & Contact page explains the project and includes placeholder contact details and a recommendation and pricing disclaimer.


### Stage 3

#### Development prompt

> Implement Firebase Email/Password Authentication in the existing BuildWise AI project.
>
> Firebase has already been configured in the Firebase Console, and Email/Password authentication has been enabled.
>
> Use the Firebase modular JavaScript SDK version 13.4.0 through CDN imports. Do not use npm or frontend frameworks.
>
> **Firebase configuration:**
>
> - Import firebaseConfig from firebase-config.local.js.
> - Initialize Firebase in firebase.js.
> - Export the Firebase authentication instance.
> - Create a firebase-config.example.js file containing placeholder configuration values.
> - Ensure firebase-config.local.js is excluded in .gitignore.
> - Never include actual API keys or private credentials in README.md or committed files.
>
> **Login and registration (index.html and auth.js):**
>
> - Preserve the existing website design.
> - Preserve the ability to switch between login and registration forms.
> - Implement account registration using createUserWithEmailAndPassword.
> - Implement login using signInWithEmailAndPassword.
> - Validate email and password inputs.
> - Require passwords to contain at least six characters, subject to the Firebase password policy.
> - Display clear authentication error messages.
> - Redirect successfully authenticated users to main.html.
> - Remove the temporary "Continue to the advisor" link.
> - Remove the temporary authentication preview messages.
> - Prevent repeated submissions while authentication is processing.
>
> **Authentication protection:**
>
> - Use onAuthStateChanged to check authentication status.
> - Redirect unauthenticated users accessing main.html or contact.html to index.html.
> - Redirect already authenticated users visiting index.html to main.html.
> - Avoid displaying protected page content before the authentication state is confirmed.
> - Preserve login sessions when the page is refreshed.
>
> **Logout functionality:**
>
> - Implement Firebase signOut on both main.html and contact.html.
> - Redirect users to index.html after successful logout.
>
> **General requirements:**
>
> - Update HTML script tags to use JavaScript modules where necessary.
> - Preserve the existing PC configuration form and recommendation placeholders.
> - Preserve the existing responsive dark-themed design.
> - Do not implement Firestore, Hugging Face, Ollama, or n8n yet.
> - Do not store user passwords manually.
> - Handle initialization and authentication errors gracefully.
>
> Update README.md with Stage 3 of the Codex Development History, including this prompt, an explanation of the implementation, and instructions for setting up the local Firebase configuration file. Preserve the Stage 1 and Stage 2 documentation.

#### Implementation

Connected the existing account forms to Firebase Email/Password Authentication using the modular 13.4.0 CDN SDK. The forms validate input, prevent duplicate submissions, and show authentication errors. Firebase's browser persistence keeps sessions across refreshes. The shared auth module waits for the session check before revealing the advisor or contact page and handles logout on both pages.

#### Local Firebase setup

1. If you do not already have `firebase-config.local.js`, copy `firebase-config.example.js` to that filename in the project root.
2. In Firebase Console, open **Project settings → General → Your apps**, select your web app, and copy its web SDK configuration values into the local file. Export the object as `firebaseConfig` or as the default export. Git ignores this file. Use the web app configuration and keep service account credentials out of client code.
3. Serve the project over HTTP so the browser can load the JavaScript modules. For example, run `python -m http.server 8000` in the project root and open `http://localhost:8000/index.html`.
4. Register or sign in with an account, refresh the advisor to check the session, and use **Logout** to return to the account page.

[Firebase CDN setup documentation](https://firebase.google.com/docs/web/alt-setup)
