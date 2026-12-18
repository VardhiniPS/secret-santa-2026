
# 🎄 Secret Santa 2026 🎁

A festive online Secret Santa gift exchange website where participants can join using their names and receive a randomly assigned person to gift.

## ✨ Features

- 🎅 Festive Christmas-themed user interface.
- 👥 Participants can join using their names.
- 🔐 Admin login with Firebase Authentication.
- 🎲 Random Secret Santa assignment.
- 🚫 Participants will never be assigned themselves.
- 🎁 Each participant can see only their own recipient.
- 👀 Personalized greeting displaying the participant's name.
- 🔒 Registration automatically closes after the shuffle.
- 🔄 Admin can reset the game and start a new round with different participant names.
- ☁️ Firebase Firestore stores participants and assignments.
- 🌐 Hosted using GitHub Pages.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Firebase Authentication
- Cloud Firestore
- GitHub Pages

## 📁 Project Structure

```text
secret-santa-2026/
│
├── index.html
├── style.css
├── app.js
├── firestore.rules
└── README.md
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/secret-santa-2026.git
```

### 2. Open the project

```bash
cd secret-santa-2026
```

Open the folder in Visual Studio Code.

### 3. Configure Firebase

Create a Firebase project and register a Web App.

Enable the following authentication providers:

- Email/Password
- Anonymous

Create a Cloud Firestore database.

Update the Firebase configuration in `app.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID"
};
```

Update the administrator UID:

```javascript
const ADMIN_UID = "YOUR_ADMIN_UID";
```

Configure Firestore security rules using the provided `firestore.rules` file. Replace the administrator UID in the rules with the correct Firebase Authentication UID.

### 4. Run locally

You can use the Visual Studio Code Live Server extension.

Open `index.html` and select:

**Open with Live Server**

## 🌐 Deploy Using GitHub Pages

1. Open your GitHub repository.
2. Navigate to **Settings**.
3. Select **Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select the `main` branch.
6. Select the `/ (root)` folder.
7. Click **Save**.

Your website will be available at:

```text
https://YOUR-USERNAME.github.io/secret-santa-2026/
```

## 🎮 How to Play

### Organizer

1. Open the website.
2. Sign in using the administrator account.
3. Initialize the game room if it has not already been created.
4. Join as a participant using your own name.
5. Share the website link with participants.
6. Wait until everyone has joined.
7. Click **Start Secret Santa**.

### Participants

1. Open the shared website link.
2. Enter their name.
3. Click **Join**.
4. Wait for the organizer to start the game.
5. View their personalized greeting and assigned recipient.
6. Keep the assigned recipient a secret!

## 🔄 Reset the Game

The administrator can use **Reset Game** to:

- Delete existing participant registrations.
- Delete existing Secret Santa assignments.
- Reopen participant registration.
- Allow participants to join again using new names.

Everyone must register again after a reset.

**Warning:** Reset permanently deletes the current participant and assignment documents in the configured Firebase room. Use this feature carefully, especially after sharing final assignments.

## 🔐 Privacy and Security

- Firebase Authentication identifies participants.
- Participants can read only their own assignment documents.
- The administrator can manage the game.
- Firestore security rules protect assignment data.
- Never publish administrator passwords or private credentials.

## 🎄 Project Goal

Make Christmas gift exchanges simple, fun, and memorable by bringing everyone together through a digital Secret Santa experience.

**Merry Christmas & Happy Gifting! 🎅🎁**
