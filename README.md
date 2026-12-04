# BuildWise AI

**Student:** Vincent Wilbert

**Course:** DGMD2400

BuildWise AI helps people choose parts for a custom PC without starting from a blank parts list. It uses a Canadian-dollar budget, primary workload, target resolution, brand preferences, and additional requirements to suggest a complete build and explain trade-offs.

## Main features

- **Login and registration:** Firebase email/password accounts with session-aware navigation and logout.
- **PC Build Advisor:** Analyze requirements and generate an eight-component build with CAD price estimates, compatibility considerations, and budget or performance warnings.
- **About & Contact:** Project overview and recommendation disclaimer. The contact section identifies Vincent Wilbert as the developer and notes that a public support email is not currently available.
- **User profiles:** Firestore records the authenticated UID, email, account creation time, and most recent explicit sign-in. Profile documents exclude passwords and ID tokens.

## Technologies and tools

The interface uses plain HTML, CSS, and JavaScript. Node.js and Express serve the three pages and AI endpoints. The Firebase web SDK handles authentication and Firestore, and Firebase Admin verifies ID tokens for the AI endpoints. Git records development milestones. Codex prompts are preserved below, and ChatGPT image generation created the project logo.

### Hugging Face workload analysis

**Analyze Requirements** runs the public [Xenova MobileBERT MNLI model](https://huggingface.co/Xenova/mobilebert-uncased-mnli) locally with the official Transformers.js library. It scores the selected usage and free-text requirements across ten categories such as gaming, streaming, quiet operation, and upgradeability. The scores are independent model estimates. For example, gaming and streaming can both score highly. That gives the advisor more context than a single usage dropdown. The model's first download is cached locally, and analysis runs independently of Ollama.

### Ollama build generation

**Generate Build** uses Ollama on the same machine with `qwen2.5:7b` by default. Matching workload scores supplement the user's explicit requirements. The server validates Ollama's structured response, totals prices in cents, and requests one revision when a build exceeds the budget. It reports the remaining overage when neither attempt meets the target. Prices and compatibility are estimates.

### Project logo

<img src="assets/logo.png" width="180" alt="Blue BW monogram with processor architecture and AI circuit patterns">

The ChatGPT-generated logo combines the BW initials with processor architecture and AI circuit patterns. The original PNG at `assets/logo.png` appears on all three pages and as the favicon. Stage 6 records the [exact image generation prompt](#logo-generation-prompt).

## Current local setup

### 1. Clone and install

Install Node.js **22.9 or later** with npm. Clone the assignment repository and install the locked dependencies.

```sh
git clone <repository-url>
cd BuildWise-AI
npm ci
```

### 2. Configure Firebase

1. Open or create a project in Firebase Console. In **Project settings → General → Your apps**, register or select a web app and copy its web SDK configuration.
2. Copy `firebase-config.example.js` to `firebase-config.local.js` in the project root. Replace the placeholders with your web app settings and retain the named `firebaseConfig` export. Git ignores the local file. Keep service account keys and private credentials out of the web configuration.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Firestore Database**, create or select the default database. In **Rules**, review existing grants, then publish the contents of [firestore.rules](firestore.rules). The app creates `users/{uid}` on registration or on the first explicit login if the document is missing. Later logins update `lastLogin`. Refreshing a session leaves its timestamps alone.

The server sends a generated module containing standard Firebase web settings, which are browser-visible by design. Authentication and Firestore rules control access.

### 3. Start and demonstrate

Run `npm start` from the project root and open `http://localhost:3000`. Register or sign in. Keep the server running during the demo.

- **Workload analysis:** Select **Primary usage**, optionally enter **Additional requirements**, and click **Analyze Requirements**. The first run downloads public weights into the ignored `.model-cache/` directory. An internet connection is needed for Firebase and the first download. A budget, Hugging Face API token, and Ollama are unnecessary for this feature.
- **Build generation:** Install and start Ollama, or launch it with `ollama serve`. Run `ollama pull qwen2.5:7b`. The default download is approximately 4.7 GB. Set a budget and click **Generate Build**. To use another downloaded model that supports structured output, copy `.env.example` to `.env`, set `OLLAMA_MODEL`, and restart BuildWise AI.
- **Unexpected 404:** An older BuildWise AI server on port 3000 may lack the current routes. Stop the old server and run `npm start` from this checkout.

The Python static server and paid Hugging Face Inference Providers integration are **superseded**. Use the Express setup above.

## Testing and limitations

- **Actual browser tests reported by Vincent:** Hugging Face classified gaming (99.6%), quiet operation (99%), and streaming (98.3%). Ollama returned a CAD $1,520 estimate for a CAD $1,500 budget. The site reported the CAD $20 overage after the correction attempt.
- **Actual local inference:** Stage 7 ran cached MobileBERT through the localhost endpoint with simulated authenticated claims. An earlier live Ollama backend test is documented in Stage 5.2.
- **Stage 7 automated checks:** JavaScript syntax, local links and assets, form-label references, responsive CSS, protected-content markup, Firestore rule source, API token rejection, invalid inputs, rate limits, static-file restrictions, and selected Git secret patterns. Firebase session and profile behavior and the Ollama retry were exercised with simulated dependencies.
- **Known limits:** Ollama may suggest excessive PSU wattage, questionable prices, inaccurate specifications, or miss explicit requirements. The reported browser test recommended 16 GB despite a 32 GB requirement. A correction can still exceed the budget. Independently verify parts and retailer prices before buying.
- **Dependency security:** The read-only Stage 7 `npm audit` reported **11 vulnerabilities, 8 moderate and 3 high**, including the `sharp`, `tar`, and `uuid` dependency chains. The earlier dry-run fix left the same total. Resolve outstanding vulnerabilities before production deployment.
- **Final manual verification:** All 12 browser tests passed. See the [Stage 7 manual results](#final-manual-browser-tests) and [Rules Playground results](#firebase-rules-playground-results). Confirm that the submission environment has the necessary models.

## Codex Development History

These stages are historical records. Stage 3's Python server and Stage 5's paid Hugging Face setup were superseded by Stage 5.1. Follow the current setup above.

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

### Stage 4

#### Development prompt

> Implement Cloud Firestore integration in the existing BuildWise AI project.
>
> The default Firestore database has already been created in the Firebase Console, and basic user ownership security rules have been published.
>
> **Firebase initialization:**
>
> - Update firebase.js to initialize and export Cloud Firestore using getFirestore.
> - Continue using Firebase modular SDK version 13.4.0 through CDN imports.
> - Preserve the existing Firebase Authentication functionality and local configuration.
>
> **User data storage:**
>
> - Create a collection named users.
> - Use the authenticated Firebase user's UID as the document ID.
> - Store the following fields:
>   - uid: Firebase user UID.
>   - email: Registered email address.
>   - createdAt: Account creation timestamp.
>   - lastLogin: Latest successful login timestamp.
> - Create the user document automatically after successful registration.
> - Create a missing user document when an existing account logs in for the first time after Firestore integration.
> - Update lastLogin after each successful login.
> - Preserve createdAt when an existing user logs in.
> - Use Firestore serverTimestamp for lastLogin and Firebase Authentication account creation metadata for createdAt.
> - Use a transaction where appropriate to prevent overwriting existing profile information.
> - Do not create duplicate documents.
> - Do not update lastLogin simply because the user refreshes or navigates between pages.
> - Never store passwords or authentication tokens in Firestore.
>
> **Error handling:**
>
> - Handle Firestore errors gracefully.
> - Display meaningful error messages if user information cannot be saved.
> - Ensure database failures do not cause infinite redirects or leave users stuck on a loading screen.
>
> **Security:**
>
> - Create a firestore.rules file containing rules that allow authenticated users to access only their own document.
> - Validate allowed document fields, UID, email, and timestamp types.
> - Require lastLogin to use the server timestamp and prevent createdAt from being modified after document creation.
> - Prevent unauthorized access and document deletion.
> - Do not deploy the rules automatically. Provide instructions for publishing them manually through Firebase Console.
> - Preserve .gitignore and do not expose private credentials.
>
> **General requirements:**
>
> - Preserve the existing website design and authentication functionality.
> - Do not implement Hugging Face, Ollama, or n8n yet.
> - Do not use npm or frontend frameworks.
> - Update README.md with Stage 4 of the Codex Development History, including this prompt, implementation explanation, Firestore setup instructions, and security rules.
> - Preserve all previous development history.

#### Implementation

Firestore uses the same Firebase app and modular 13.4.0 CDN SDK as Authentication. After explicit registration or login, a transaction creates `users/{uid}` if missing. New documents store the UID, registered email, Firebase Authentication account creation time, and a server timestamp for `lastLogin`. Existing documents update only `lastLogin`. Session restoration, refreshes, and navigation do not trigger writes.

Profile saves wait up to eight seconds before the advisor opens with a warning. A timeout means the app could not confirm the write. A later explicit login attempts the save again.

#### Firestore setup

1. Use the Stage 3 local configuration for the Firebase project with the default Firestore database.
2. In Firebase Console, open **Firestore Database → Rules** for the default database. Paste the contents of [firestore.rules](firestore.rules) into the editor and select **Publish**. Review any existing rules before replacing them, including overlapping rules that could grant broader access.
3. Register or log in explicitly, then check **Firestore Database → Data** for `users/{uid}`. Log out and back in to confirm that only `lastLogin` changes. Refresh the advisor to confirm that neither timestamp changes.

#### Security rules

The rules allow users to read their own document by UID and enforce the four-field schema on writes. The email must match the authenticated token, and `lastLogin` must match Firestore's request time. Updates can change only `lastLogin`. Listing and deleting documents are denied. The client gets `createdAt` from Firebase Authentication metadata. Firestore rules validate its type and prevent later changes.

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      function isOwner() {
        return request.auth != null && request.auth.uid == uid;
      }

      function validProfile() {
        let profile = request.resource.data;
        let fields = ['uid', 'email', 'createdAt', 'lastLogin'];
        return profile.keys().hasAll(fields)
          && profile.keys().hasOnly(fields)
          && profile.uid is string
          && profile.uid == uid
          && profile.email is string
          && profile.email.size() > 0
          && profile.email == request.auth.token.email
          && profile.createdAt is timestamp
          && profile.lastLogin is timestamp
          && profile.lastLogin == request.time;
      }

      allow get: if isOwner();
      allow create: if isOwner() && validProfile();
      allow update: if isOwner() && validProfile()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['lastLogin']);
      allow list, delete: if false;
    }
  }
}
```

[Firestore transactions](https://firebase.google.com/docs/firestore/manage-data/transactions) · [Firestore field validation](https://firebase.google.com/docs/firestore/security/rules-fields)

### Stage 5

#### Development prompt

> Implement Hugging Face AI integration in the existing BuildWise AI project.
>
> Node.js and npm are already installed. A local .env file contains HF_TOKEN.
>
> **Backend requirements:**
>
> - Create a lightweight Node.js backend using Express.
> - Create package.json and an npm start command.
> - Use port 3000 and bind to localhost for local development.
> - Load HF_TOKEN from .env on the server only.
> - Create an .env.example file with placeholder values.
> - Use the Hugging Face chat completions API at [https://router.huggingface.co/v1/chat/completions](https://router.huggingface.co/v1/chat/completions).
> - Make the model configurable through an HF_MODEL environment variable.
> - Select a currently supported, inexpensive instruction-following model and document the selection.
> - Create a POST /api/generate-build endpoint.
> - Verify Firebase ID tokens on the backend before allowing inference requests.
> - Validate all submitted inputs.
> - Implement request rate limiting and timeouts.
> - Never expose the Hugging Face token to the browser.
> - Serve only explicitly permitted frontend files. Never serve .env, .git, backend source files, private credentials, or node_modules.
>
> **AI recommendation requirements:**\
> Generate a complete PC build based on:
>
> - Budget in CAD.
> - Primary usage.
> - Target resolution.
> - CPU preference.
> - GPU preference.
> - Additional requirements.
>
> Return structured JSON containing:
>
> - CPU.
> - GPU.
> - Motherboard.
> - RAM.
> - Storage.
> - Power supply.
> - Cooling.
> - Case.
> - Estimated individual component prices in CAD.
> - Estimated total cost in CAD.
> - Explanation of component choices.
> - Compatibility considerations.
> - Budget and performance warnings.
>
> Validate the returned JSON and calculate the total cost from the individual component prices. Clearly label prices and compatibility recommendations as AI-generated estimates.
>
> **Frontend requirements:**
>
> - Update main.js to connect the Generate Build button to the backend.
> - Include the authenticated user's Firebase ID token in the request.
> - Display actual AI recommendations in the existing recommendations panel.
> - Display individual component prices and estimated total cost.
> - Display the AI explanation and compatibility warnings.
> - Show a loading message while generating.
> - Prevent duplicate submissions.
> - Handle API errors, insufficient credits, rate limits, invalid responses, and unavailable models gracefully.
> - Never display fabricated fallback recommendations as actual AI results.
> - Preserve the existing responsive dark-themed design.
>
> **General requirements:**
>
> - Preserve Firebase Authentication and Firestore functionality.
> - Preserve firestore.rules.
> - Ensure .env, private credentials, and node_modules are excluded from Git.
> - Do not read, print, or expose the actual HF_TOKEN.
> - Do not automatically purchase credits or enable paid services.
> - Do not implement Ollama or n8n yet.
> - Update README.md with Stage 5 of the Codex Development History, including this prompt, implementation details, dependency installation, environment setup, and instructions for running the website.
> - Preserve all previous development history.

#### Implementation

The Express server verifies Firebase ID tokens for the configured Firebase project and validates build inputs before calling Hugging Face. It allows up to five requests per user and 20 per IP per minute, with one active generation per account, a five-second verification deadline, and a 45-second inference deadline. The per-minute counters are held in memory and reset when the server restarts. Only the build preferences are sent to Hugging Face. The backend validates the structured result and totals the eight component estimates in integer cents. The advisor labels prices and compatibility guidance as estimates and reports failures in the build form.

The default model is `Qwen/Qwen3.5-9B:deepinfra`, an instruction-following model listed with structured output support and low per-token rates. Set `HF_MODEL` to another current Hugging Face Inference Providers chat model that supports structured output if availability changes. Review usage and pricing in the provider catalog. [Hugging Face model catalog](https://huggingface.co/inference/models) · [Chat completion API](https://huggingface.co/docs/inference-providers/tasks/chat-completion)

The server allowlists frontend files and generates the browser Firebase settings module from standard Firebase web app fields. The Firebase web API key is part of that public client configuration. Keep the Hugging Face token and any service account credentials server-side. Firebase Admin validates the token using this project's ID and Google's signing keys. Firestore still uses the existing browser SDK and ownership rules.

#### Install and run

1. Install Node.js 22 or later and run `npm install` in the project root.
2. Set up `firebase-config.local.js` as described in Stage 3 and follow Stage 4 for Firestore rules. Use a config object exported as `firebaseConfig` or as the default export.
3. Keep your existing `.env`, or copy `.env.example` to `.env` if it is missing. Set `HF_TOKEN` to your Hugging Face token with Inference Providers permissions. Set `HF_MODEL` only if you want to override the default. Restart the server after environment changes.
4. Run `npm start` and open `http://localhost:3000`. Sign in, complete the PC build form, and click **Generate Build**. Use this server for Stage 5 so the browser and API share the same origin.

### Stage 5.1

#### Development prompt

> Revise Stage 5 of the existing BuildWise AI project to support free local AI inference.
>
> The current Hugging Face Inference Providers integration returns an insufficient credits error. The project must include a working Hugging Face AI capability for the college assignment, but we do not want to purchase credits.
>
> **Hugging Face requirements:**
>
> - Use the official @huggingface/transformers JavaScript library.
> - Use the public Xenova/mobilebert-uncased-mnli model for local zero-shot text classification.
> - Implement a workload analysis feature that analyzes the user's primary usage and additional requirements.
> - Classify requirements into relevant categories such as gaming, streaming, video editing, 3D rendering, programming, office productivity, AI workloads, quiet operation, compact size, and upgradeability.
> - Use multi-label classification because users may have multiple priorities.
> - Download and cache the model locally.
> - Reuse the initialized model instead of loading it for every request.
> - Do not require a Hugging Face API token or paid inference credits.
> - Display the actual Hugging Face classification results in a clearly labeled Workload Analysis section on the main project page.
> - Include a separate Analyze Requirements button so the Hugging Face feature can be demonstrated independently of Ollama.
> - Clearly label classification scores as model estimates.
> - Never fabricate classification results.
>
> **Ollama requirements:**
>
> - Integrate Ollama as the main PC build generation provider.
> - Use the local Ollama API at [http://127.0.0.1:11434/api/chat](http://127.0.0.1:11434/api/chat).
> - Use qwen2.5:7b as the default model, configurable through an environment variable.
> - Include the Hugging Face workload analysis results in the PC build generation prompt when available.
> - Preserve the existing budget, resolution, CPU preference, GPU preference, and additional requirements.
> - Request structured JSON using Ollama's structured output capabilities.
> - Preserve the existing component recommendation format, estimated prices in CAD, total cost, compatibility considerations, and explanation.
> - Validate AI responses and calculate the total price from individual component prices.
> - Clearly identify prices and compatibility suggestions as AI-generated estimates.
> - Handle missing models, unavailable Ollama servers, download failures, timeouts, and invalid responses gracefully.
>
> **Frontend requirements:**
>
> - Preserve the existing responsive dark-themed design.
> - Add a Hugging Face Workload Analysis section.
> - Show actual classification labels and scores.
> - Show loading indicators during analysis and build generation.
> - Keep the existing Generate Build button.
> - Clearly identify which AI technology powers each feature.
> - Do not add additional website pages.
>
> **Backend and security requirements:**
>
> - Preserve Firebase Authentication and Firestore functionality.
> - Preserve Firebase ID token verification, input validation, rate limiting, and restricted static file serving.
> - Apply authentication and input validation to the workload analysis endpoint.
> - Prevent excessive concurrent AI requests.
> - Remove the requirement for HF_TOKEN when starting the application.
> - Remove paid Hugging Face inference calls from the default workflow.
> - Do not expose or read unnecessary private credentials.
> - Preserve existing environment variables required by Firebase.
> - Exclude downloaded model caches, .env files, private credentials, and node_modules from Git.
> - Update package.json, package-lock.json, and .env.example as necessary.
> - Do not automatically enable paid services.
> - Do not implement n8n or generate the logo yet.
>
> **Documentation requirements:**
>
> - Preserve all previous Codex development history in README.md.
> - Add this prompt as Stage 5.1.
> - Explain the original Hugging Face billing problem and how local Transformers.js inference resolves it.
> - Include the Hugging Face model link and explain why workload classification is useful for BuildWise AI.
> - Explain Ollama's role in PC build generation.
> - Document installation, model downloads, first-run requirements, and instructions for running both AI features.
> - Document the actual test results without claiming untested functionality works.
>
> Review the existing files before modifying them. Make only the changes necessary for this stage and summarize all modified files afterward. Do not automatically create a Git commit.

#### Implementation

Stage 5 called Hugging Face Inference Providers and encountered an insufficient-credits error. Stage 5.1 downloads the public MobileBERT weights and uses the official Transformers.js library to run inference on the server's CPU. No Hugging Face API token or inference credits are required. The model is initialized on the first analysis, reused by the worker, and cached on disk in the ignored `.model-cache/` directory. [Xenova/mobilebert-uncased-mnli model](https://huggingface.co/Xenova/mobilebert-uncased-mnli)

Multi-label classification scores ten priorities independently. For example, a gaming build can also need streaming capacity, a compact case, and quiet cooling. Scores are model estimates and do not need to sum to 100%.

Ollama generates the complete build on the local machine. A build can run independently, or use the latest analysis from the same user if the usage and requirements still match. Matching analysis results are held in memory for reuse for up to 30 minutes. The app requests schema-constrained JSON, validates the components and estimates, and calculates the total in integer CAD cents. [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs)

Both endpoints require Firebase authentication and share per-user and per-IP limits. The local server runs one AI request at a time, with deadlines of two minutes for analysis and three minutes for generation. Model cache files are outside the static allowlist.

#### Install and run

1. Install Node.js 22.9 or later and run `npm install` in the project root. Keep your existing Stage 3 Firebase configuration and Stage 4 Firestore rules.
2. Start the website with `npm start`, open `http://localhost:3000`, and sign in. If an older server is already running on port 3000, restart it to load the new endpoints. The `.env` file is optional for local AI. Existing Firebase-related settings still work. Legacy `HF_TOKEN` and `HF_MODEL` are unused by the AI features.
3. Select **Primary usage**, optionally enter **Additional requirements**, and click **Analyze Requirements**. The first run needs internet access to download public model files and write access to `.model-cache/`. Later analyses use the cache. This button works independently of Ollama and does not require a budget.
4. For build generation, install [Ollama](https://ollama.com/download), start the Ollama app or run `ollama serve`, and run `ollama pull qwen2.5:7b`. The default download is about 4.7 GB and needs sufficient memory to run. To override it, pull a different local model that supports structured output, set `OLLAMA_MODEL` in `.env`, and restart BuildWise AI. [Default Ollama model](https://ollama.com/library/qwen2.5:7b)
5. Enter a CAD budget, set the remaining preferences, and click **Generate Build**. To include workload scores, run **Analyze Requirements** first with the same usage and requirements. Estimates exclude tax and shipping.

#### Verification

- Ran the real MobileBERT model on CPU after downloading it without a token. For the gaming and streaming sample, the top scores included quiet operation (99.1%), streaming (97.3%), and gaming (96.6%). For the content creation sample, 3D rendering scored 99.8% and video editing 99.4%.
- Ran the localhost analysis endpoint with the cached model and mocked authenticated Firebase claims. Verified token rejection, input validation, shared rate and concurrency limits, use of matching analysis in the Ollama prompt, CAD totals, missing-model and unavailable-server handling, invalid-output rejection, and blocked access to private files. Also checked advisor element references and the Ollama deadline with a simulated timeout. Ollama responses in these checks were simulated.
- The local Ollama service was unreachable and the default model was absent from its standard cache. Live Ollama generation, Firebase sign-in, and browser rendering were not tested.

### Stage 5.2

#### Development prompt

> Improve the existing BuildWise AI PC recommendation quality as Stage 5.2.
>
> Both Hugging Face workload classification and local Ollama build generation have been successfully tested through the website.
>
> However, during testing with a CAD $1,500 gaming budget, 1440p resolution, AMD CPU preference, and NVIDIA GPU preference, Ollama generated a build costing CAD $2,329.92. It also recommended an unnecessarily expensive motherboard, a 1200W power supply, older hardware, and questionable component prices.
>
> Improve the existing recommendation logic with the following requirements:
>
> **Budget management**
>
> - Treat the user's budget as a strict target whenever reasonably achievable.
> - Prioritize performance and value rather than premium component brands.
> - Allocate the budget appropriately according to the user's primary usage.
> - For gaming builds, prioritize GPU performance.
> - Avoid unnecessarily expensive motherboards, excessive power supply wattage, and premium cooling solutions.
> - Calculate the total using the existing server-side price calculation.
> - If the initial recommendation exceeds the budget, attempt one additional generation requesting a revised, lower-cost build.
> - Keep the total request duration within a reasonable, explicitly documented timeout. Update frontend and backend timeouts consistently if necessary.
> - If the revised build still exceeds the budget, return the better valid recommendation with a clear warning.
> - Never fabricate prices or artificially reduce component estimates to satisfy the budget.
>
> **Hardware recommendation quality**
>
> - Prefer reasonably modern, good-value components when appropriate.
> - Recommend older hardware only when it offers a meaningful budget or performance advantage.
> - Recommend appropriate power supply wattage with reasonable headroom.
> - Consider CPU socket, motherboard chipset, RAM generation, cooler clearance, GPU clearance, power connectors, and case airflow.
> - Preserve explicit user preferences and additional requirements whenever possible.
> - Explain any compromises required by the budget.
> - Do not treat low Hugging Face workload scores as reasons to ignore explicit user requirements.
> - Do not claim that estimated prices are verified live retailer prices.
>
> **Preservation requirements**
>
> - Preserve the existing Hugging Face model and workload analysis feature.
> - Preserve the local Ollama integration and configurable model.
> - Preserve Firebase Authentication, Firestore, security rules, input validation, rate limiting, and restricted static file serving.
> - Preserve the existing responsive user interface.
> - Do not introduce paid APIs, web scraping, or additional dependencies unless necessary.
> - Do not implement n8n or the project logo yet.
>
> **Documentation**
>
> - Preserve all previous Codex development history.
> - Add this prompt and implementation explanation under Stage 5.2 in README.md.
> - Document the successful local Hugging Face and Ollama browser tests.
> - Document the original 404 error caused by a previously running server on port 3000 and its resolution.
> - Document the original over-budget recommendation and the improvements made.
> - Clearly distinguish actual tests from simulated tests.
> - Do not claim that the revised recommendation works until it has been tested.
>
> Review the existing implementation before making changes. Modify only the necessary files, summarize all changes, and do not automatically create a Git commit.

#### Implementation

The Ollama prompt treats the CAD budget as a strict target when achievable and uses the primary workload to guide spending. Gaming requests include flexible per-part dollar targets with the largest share assigned to the GPU. The prompt asks for good-value hardware, explains when older parts make sense, prefers appropriately sized PSUs and modest motherboards and coolers, and requests compatibility checks for socket, chipset and BIOS, RAM generation, clearances, connectors, headroom, and airflow. Explicit user requirements take priority over the Hugging Face scores.

The server still adds prices in integer cents. When the first valid build exceeds the budget, Ollama gets one additional request with the previous parts, calculated total, and exact amount to save. The revision must change parts to save money. The server rejects a revision that lowers the price of an unchanged part with the same name. If both builds are valid, it returns the one with the lower estimated total and shows the exact overage if applicable. If the revision fails or times out, it returns the first build with a warning. The server also removes common claims of budget fit from model text when its calculated total is over budget. Prices remain unverified model estimates.

Both Ollama attempts share the existing **180-second server inference deadline**. The browser keeps its **190-second HTTP timeout** so it can receive the result after server-side authentication and inference. Workload analysis keeps its separate timeout.

#### Local testing and troubleshooting

- **Earlier browser tests, reported by the user.** Hugging Face workload classification and local Ollama build generation both ran successfully through the website. A previously running server on port 3000 caused a 404 because it did not have the new route. Stopping the old server and restarting BuildWise AI with `npm start` resolved it.
- **Original browser recommendation, reported by the user.** A CAD $1,500 request for 1440p gaming with AMD CPU and NVIDIA GPU preferences returned a CAD $2,329.92 estimate. It included an expensive motherboard, a 1200 W PSU, older hardware, and questionable estimates.
- **Live Stage 5.2 Ollama test.** Calling the backend generation function directly against the installed `qwen2.5:latest` model with the same inputs produced CAD $1,534.92 on both attempts and a 550 W PSU. The server kept the first build and reported the CAD $34.92 overage. This verified that the live retry ran, but it did not meet the target or independently verify the chosen parts or prices. This was a local backend test rather than a new browser test.
- **Simulated Stage 5.2 tests.** Controlled responses tested an on-budget result without a retry, an on-budget revision, selection between two over-budget builds, unchanged-part repricing, invalid output, the shared timeout, and removal of a contradictory budget-fit claim.
- **Stage 5.2 browser test, reported by the user.** Hugging Face classified gaming (99.6%), quiet operation (99%), and streaming (98.3%). Ollama generated a build estimated at CAD $1,520 against a CAD $1,500 budget. After the budget correction attempt, the server correctly reported the CAD $20 overage.
- **Remaining AI limitations observed in the browser test.** The build included excessive PSU wattage, questionable component price estimates, and inaccurate hardware specifications. It also recommended 16 GB of RAM despite an explicit 32 GB requirement.

#### Dependency security audit

- The reported `npm audit` found 11 vulnerabilities (8 moderate and 3 high). The findings involved `sharp`, `tar`, and `uuid` through dependency chains for Transformers.js, ONNX Runtime, and Firebase Admin.
- `npm audit fix --dry-run` proposed downgrading `gaxios` from 6.7.1 to 6.3.0 and still reported 11 vulnerabilities. No dependency changes were applied. Forced upgrades were avoided because they would require potentially breaking major dependency changes.
- BuildWise AI is intended as a local educational prototype. Resolve the outstanding dependency vulnerabilities before deploying it to production.

### Stage 6

#### Development prompt

> Stage 6 — AI-Generated Logo Integration
>
> Integrate the existing AI-generated BuildWise AI logo located at assets/logo.png into the website.
>
> Requirements:
>
> - Replace all existing logo placeholders across index.html, main.html, and contact.html with the generated logo.
> - Preserve the existing dark theme, blue accents, typography, and responsive layout.
> - Display the logo prominently on the login page and at an appropriate smaller size in the navigation bars.
> - Preserve the image's original aspect ratio and transparency.
> - Add appropriate alternative text for accessibility.
> - Ensure the logo displays correctly on desktop and mobile devices.
> - Use the logo as the website favicon if suitable.
> - Update server.js to explicitly allow serving assets/logo.png through the existing static file allowlist. Do not expose the entire project directory.
> - Remove unused logo-placeholder CSS if no longer needed.
> - Do not modify Firebase Authentication, Firestore, Hugging Face, Ollama, or existing AI functionality.
>
> Update README.md with a Stage 6 section documenting:
>
> - The logo was generated using ChatGPT's AI image generation capability.
> - The logo represents BuildWise AI through BW initials, computer processor architecture, and AI circuit patterns.
> - The logo file is stored at assets/logo.png.
> - Include the exact image generation prompt below.
>
> Logo generation prompt:
>
> "Design a premium futuristic logo for BuildWise AI, an AI-powered custom PC building assistant. Create a bold, interlocking BW monogram that seamlessly incorporates computer processor architecture and artificial intelligence circuit patterns. Use sharp geometric edges, intelligent negative space, and an electric blue to cyan gradient. The design should feel like a high-end PC hardware brand combined with a modern AI technology company. Keep it minimal, symmetrical, distinctive, and recognizable at small sizes. Flat vector-style design, transparent background, no mockups, no additional text, no excessive glow, no 3D effects."
>
> Document this Codex development prompt and summarize the changes made. Preserve all previous development history.
>
> Verify the implementation and report all modified files. Do not create a Git commit yet.

#### Logo generation prompt

> Design a premium futuristic logo for BuildWise AI, an AI-powered custom PC building assistant. Create a bold, interlocking BW monogram that seamlessly incorporates computer processor architecture and artificial intelligence circuit patterns. Use sharp geometric edges, intelligent negative space, and an electric blue to cyan gradient. The design should feel like a high-end PC hardware brand combined with a modern AI technology company. Keep it minimal, symmetrical, distinctive, and recognizable at small sizes. Flat vector-style design, transparent background, no mockups, no additional text, no excessive glow, no 3D effects.

#### Implementation

The BuildWise AI logo was generated using ChatGPT's AI image generation capability and is stored at `assets/logo.png`. It combines the BW initials with computer processor architecture and AI circuit patterns in blue and cyan.

The login page displays the large logo, and the advisor and contact page navigation use a smaller mark beside the project name. All three pages use the PNG as their favicon. CSS scales the image with its original aspect ratio and transparency. The login image has descriptive alternative text. The navigation images use empty alternative text because the adjacent brand name already labels their links. Express serves the single PNG through the existing static allowlist.

Local HTTP checks verified the original PNG bytes and image content type, the logo and favicon markup on all three pages, responsive sizing rules, and 404 responses for unlisted files. Browser rendering was not tested.

### Stage 7

#### Development prompt

> Stage 7 — Final Project Review and Documentation
>
> Perform a comprehensive final review of the BuildWise AI project before submission for DGMD2400.
>
> Verify the project against the following assignment requirements:
>
> 1. HTML, CSS, and JavaScript implementation.
> 2. Three functional pages: Login, Main Project, and About & Contact.
> 3. Firebase email/password authentication.
> 4. Firestore storage of authenticated user UID, email, and login date without storing passwords.
> 5. At least one functional Hugging Face AI capability that contributes to the project's purpose.
> 6. AI-generated project logo.
> 7. Separate Codex development prompts documented throughout development.
> 8. Regular Git commits.
> 9. Optional Ollama integration.
> 10. No exposed private credentials, API tokens, passwords, or private configuration files.
>
> Review the application for:
>
> - Broken links and missing assets.
> - JavaScript errors.
> - Authentication and protected-page behavior.
> - Firestore security rules.
> - AI request validation and error handling.
> - Responsive layout and accessibility.
> - Accidental exposure of sensitive files.
> - Consistency between the actual implementation and README documentation.
>
> Finalize README.md with a clear, student-friendly structure containing:
>
> - Project title: BuildWise AI.
> - Student name: Vincent Wilbert.
> - Project description and the problem it solves.
> - Main features.
> - Technologies and tools used.
> - Explanation of the Hugging Face MobileBERT workload classification capability and why it is useful.
> - Explanation of the local Ollama integration.
> - AI-generated logo and exact generation prompt.
> - Complete installation, Firebase configuration, and application startup instructions for a new user cloning the repository.
> - Important Codex prompts from every development stage and summaries of what was created, changed, or fixed.
> - Problems encountered and their solutions.
> - Actual testing results and known limitations.
> - Remaining dependency security vulnerabilities.
>
> Preserve the previous development history. Clearly identify the original paid Hugging Face API approach and earlier Python server instructions as superseded approaches, not current setup instructions.
>
> Remove outdated references describing the completed project as a starter project or containing unfinished feature placeholders.
>
> Do not claim that unperformed tests passed. Clearly distinguish automated verification, simulated tests, and actual browser tests.
>
> Do not upgrade dependencies, introduce new features, or expose private credentials. Report any application issues before modifying application code.
>
> Do not create a Git commit or publish the repository yet.
>
> Provide a final summary containing:
>
> - Assignment requirements satisfied.
> - Issues discovered.
> - Files modified.
> - Tests performed.
> - Tests that still require manual verification.
> - Remaining submission tasks.

#### Review outcome

Consolidated the current setup, tests, limitations, and submission checks at the top of the README. Preserved the earlier prompts and implementation notes. Git contained six milestone commits covering initialization, interface, authentication, Firestore, local AI, and branding. The About & Contact page is reachable and includes the project overview and disclaimer. BuildWise AI was developed by Vincent Wilbert as an academic project for DGMD2400 at Langara College. A public support email is not currently available.

Local tests confirmed the logo and other referenced files were served, and that private files and backend source returned 404. The Firebase configuration route returned only the expected public web fields. A targeted scan of paths and common secret patterns across all six commits found no matches. The initial automated review inspected the Firestore rules source. The final manual browser checks and Rules Playground simulations are recorded below.

Only this README changed. No dependencies were upgraded and no commit was created.

#### Final manual browser tests

Vincent reported that all **12 final browser tests passed**. The checks covered registration, login, incorrect-password rejection, session persistence, Firestore profile storage, Hugging Face workload analysis, Ollama build generation, navigation, mobile layout, keyboard navigation, and unauthenticated access restrictions on both `main.html` and `contact.html`.

#### Firebase Rules Playground results

| Simulated request | Result |
| --- | --- |
| Authenticated user reads their own document | Allowed |
| Authenticated user reads another user's document | Denied |
| Unauthenticated user reads a document | Denied |
| Authenticated user deletes their own document | Denied |

The rule `allow list, delete: if false;` explicitly denies collection listing. Listing was verified by code inspection only because the Rules Playground does not offer a list simulation.
