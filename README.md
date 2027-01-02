# CARDIFY Frontend

The frontend of **CARDIFY – Digital Business Card Generator**. This application provides the user interface where people can create, customize, preview, and share digital business cards.

## Project Overview

CARDIFY helps everyone create a professional digital business card without needing advanced design skills.

The frontend is responsible for:
- Displaying pages and components.
- Collecting information entered by users.
- Showing card templates and customization options.
- Previewing digital business cards.
- Sending requests to the backend API.
- Displaying success messages and errors.

## Planned Features

- Create a digital business card.
- Enter personal and professional information.
- Browse and select card templates.
- Customize card colors, fonts, and layouts.
- Preview a card before saving.
- Add clickable contact and social media links.
- Display a QR code when supported by the backend.
- Edit existing card information.
- Share or download a card where supported.

> Features are planned and may not all be implemented yet. Update this list as development progresses.

## Technology Stack

- **HTML** – page structure
- **CSS** – styling and responsive layout
- **JavaScript** – page behavior and user interactions
- **Git and GitHub** – version control and teamwork

Add any libraries or tools the team officially chooses here.

## Repository Structure

The structure below is a suggested starting point. Adjust it to match the actual project:

```text
cardify-frontend/
├── assets/
│   ├── images/
│   └── icons/
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── api.js
├── pages/
├── index.html
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone <https://github.com/CARDIFY-GROUP/CARDIFY-FRONTENT.git>
```

Replace the placeholder with your team's frontend GitHub URL.

### 2. Open the project

Open the project folder in your code editor, such as VS Code.

### 3. Run the frontend

From the frontend folder, start a local static server:

```bash
npx --yes http-server -p 3000
```

Open `http://localhost:3000`. The default classroom demo mode does not require the backend or MySQL. Register an account in the browser; its account and cards stay in that browser's local storage.

If your team adds a build tool or development server, document its exact commands here.

## Connecting to the Backend

The frontend communicates with the backend through API requests.

Set the deployed backend URL in `config/config.js`:

```js
window.CARDIFY_API_URL = 'https://your-api.example.com';
window.CARDIFY_USE_BACKEND = true;
```

For a classroom demo without MySQL, leave `CARDIFY_USE_BACKEND` false (the default). Accounts and cards are saved only in the current browser's local storage; use `true` only after the backend and database are configured.

For a local-only admin demo, set `localStorage.setItem('cardify:demoAdminEmail', 'admin@example.com')` in that browser's developer console, then register or sign in with that email. This only enables the local demo dashboard; it grants no backend privileges and must not be used as production authorization.

For example, the frontend may send a request to the backend to:
- Create a business card.
- Get a user's cards.
- Update a card.
- Delete a card.

Keep the backend API base URL in one place (for example, in `js/api.js`) rather than repeating it throughout the code.

The backend repository README should explain how to start the API and which endpoints are available.

Run the API mapping tests with Node.js:

```bash
node --test
```

## Team Workflow

1. Check your assigned task before coding.
2. Pull the latest changes before starting work.
3. Create a branch if required by the team.
4. Write clear, organized code.
5. Test your changes in the browser.
6. Use clear commit messages.
7. Push your branch and create a Pull Request if the team uses code review.
8. Tell the team when your task is ready or when you need help.

## Development Status

**Status: In Development**

The frontend is being developed step by step. Update this README when the team adds or changes features, tools, or setup instructions.

## Team

- **Project:** CARDIFY – Digital Business Card Generator
- **Team Leader:** Veasna TOUCH (Kevin)
- **Class:** WEP-C 2027 – Passerelles Numériques Cambodia
- **Team Member:** Sotheany HOU ( FRONT-END)
- **Team Member:** Soklin CHORK ( BACK-END)
