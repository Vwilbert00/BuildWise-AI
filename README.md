# BuildWise AI

BuildWise AI is an AI-powered PC Build Advisor project. This starter uses plain HTML, CSS, and JavaScript.

Open `index.html` in a browser to explore the site. The navigation connects the account, advisor, and contact pages. Authentication and build recommendations are placeholders.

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
