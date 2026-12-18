
// =========================================
// CHRISTMAS INTRO ANIMATION CONTROLLER
// =========================================

const christmasIntro = document.getElementById("christmasIntro");
const mainWebsite = document.getElementById("mainWebsite");
const skipIntroButton = document.getElementById("skipIntro");
const santaVideo = document.getElementById("santaVideo");

const santaScene = document.querySelector(".santa-scene");
const houseScene = document.querySelector(".house-scene");
const doorwayScene = document.querySelector(".doorway-scene");

let introFinished = false;
let houseSceneStarted = false;
let doorwaySceneStarted = false;
let introTimer = null;

function finishChristmasIntro() {
  if (introFinished) return;

  introFinished = true;
  clearTimeout(introTimer);

  // Stop and hide every intro scene.
  santaVideo.pause();

  santaScene.style.display = "none";
  houseScene.style.display = "none";
  doorwayScene.style.display = "none";

  christmasIntro.classList.add("intro-finished");
  mainWebsite.classList.add("website-revealed");

  setTimeout(() => {
    christmasIntro.style.display = "none";
  }, 1600);
}

// Slide 2: Christmas house.
function startHouseScene() {
  if (introFinished || houseSceneStarted) return;

  houseSceneStarted = true;

  // Completely remove Slide 1.
  santaVideo.pause();
  santaVideo.removeAttribute("src");
  santaVideo.querySelectorAll("source").forEach(source => {
    source.removeAttribute("src");
  });
  santaVideo.load();

  santaScene.style.display = "none";
  santaScene.style.visibility = "hidden";
  santaScene.style.opacity = "0";

  // Hide Slide 3 until Slide 2 finishes.
  doorwayScene.style.display = "none";
  doorwayScene.style.visibility = "hidden";
  doorwayScene.style.opacity = "0";

  // Show Slide 2.
  houseScene.style.display = "block";
  houseScene.style.visibility = "visible";
  houseScene.style.opacity = "1";
  houseScene.style.animation = "none";

  // Restart its animation cleanly.
  void houseScene.offsetWidth;
  houseScene.style.animation = "houseScene 5s ease forwards";

  // Start Slide 3 only after Slide 2 completes.
  introTimer = setTimeout(startDoorwayScene, 5000);
}

// Slide 3: Doorway.
function startDoorwayScene() {
  if (introFinished || doorwaySceneStarted) return;

  doorwaySceneStarted = true;

  // Hide Slide 2 completely.
  houseScene.style.display = "none";
  houseScene.style.visibility = "hidden";
  houseScene.style.opacity = "0";

  // Show Slide 3.
  doorwayScene.style.display = "block";
  doorwayScene.style.visibility = "visible";
  doorwayScene.style.opacity = "1";
  doorwayScene.style.animation = "none";

  void doorwayScene.offsetWidth;
  doorwayScene.style.animation = "doorwayScene 4.5s ease forwards";

  const doorwayHouse = document.querySelector(".doorway-house");
  const doorwayDoor = document.querySelector(".doorway-door");
  const doorwayLight = document.querySelector(".doorway-light");

  doorwayHouse.style.animation =
    "cameraApproach 3s ease 0.5s forwards";

  doorwayDoor.style.animation =
    "openDoor 2s ease 3s forwards";

  doorwayLight.style.animation =
    "doorLight 1.5s ease 3.5s forwards";

  introTimer = setTimeout(finishChristmasIntro, 5000);
}

// Slide 1: Start local video.
santaVideo.addEventListener("ended", startHouseScene);

santaVideo.addEventListener("error", () => {
  console.error("Santa video could not be loaded.");
  startHouseScene();
});

santaVideo.play().catch(error => {
  console.warn("Video autoplay was blocked:", error);
  startHouseScene();
});

// Skip intro.
skipIntroButton.addEventListener("click", finishChristmasIntro);


// =========================================
// FIREBASE CONFIGURATION
// =========================================

const firebaseConfig = {
  apiKey: "AIzaSyCWAU8v98_nX-d27wh_p_UerXgdR03Yhk8",
  authDomain: "secret-santa-2026-a4d7d.firebaseapp.com",
  projectId: "secret-santa-2026-a4d7d",
  storageBucket: "secret-santa-2026-a4d7d.firebasestorage.app",
  messagingSenderId: "884023935724",
  appId: "1:884023935724:web:372dc45e301b46df49dbc9",
  measurementId: "G-CWLSQ037E7"
};
const ADMIN_UID = "BmcnmGkDuHRBCcZSRX195MAHZ5x2";
const ROOM_ID = "christmas-2026";

const statusBanner = document.getElementById("statusBanner");
const joinForm = document.getElementById("joinForm");
const joinButton = document.getElementById("joinButton");
const nameInput = document.getElementById("participantName");
const participantList = document.getElementById("participantList");
const participantCount = document.getElementById("participantCount");
const resultCard = document.getElementById("resultCard");
const recipientName = document.getElementById("recipientName");
const ownName = document.getElementById("ownName");

const adminLoginForm = document.getElementById("adminLoginForm");
const adminControls = document.getElementById("adminControls");
const adminSignedIn = document.getElementById("adminSignedIn");
const initializeButton = document.getElementById("initializeButton");
const shuffleButton = document.getElementById("shuffleButton");
const resetButton = document.getElementById("resetButton");
const logoutButton = document.getElementById("logoutButton");

let auth;
let db;
let currentUser = null;
let isAdmin = false;
let gameStatus = "not-created";

let stopParticipantsListener = null;
let stopGameListener = null;
let stopAssignmentListener = null;

let participantCache = [];


// =========================================
// DISPLAY STATUS MESSAGES
// =========================================

function showStatus(message, type = "") {
  statusBanner.textContent = message;
  statusBanner.className = `notice ${type}`;
}


// =========================================
// BUTTON LOADING STATES
// =========================================

function setBusy(button, busy, label) {
  button.disabled = busy;

  if (busy) {
    button.dataset.originalText = button.textContent;
  }

  button.textContent = busy
    ? label
    : (button.dataset.originalText || label);
}


// =========================================
// FIRESTORE REFERENCES
// =========================================

function roomRef() {
  return db.collection("games").doc(ROOM_ID);
}

function participantsRef() {
  return db.collection("games")
    .doc(ROOM_ID)
    .collection("participants");
}

function assignmentsRef() {
  return db.collection("games")
    .doc(ROOM_ID)
    .collection("assignments");
}


// =========================================
// RENDER PARTICIPANT LIST
// =========================================

function renderParticipants(snapshot) {
  participantCache = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })).sort((a, b) =>
    (a.name || "").localeCompare(b.name || "")
  );

  participantCount.textContent = participantCache.length;
  participantList.innerHTML = "";

  if (!participantCache.length) {
    const li = document.createElement("li");
    li.className = "empty-state";
    li.textContent = "No names yet. Be the first to join!";
    participantList.appendChild(li);

    updateAdminButtons();
    return;
  }

  participantCache.forEach(person => {
    const li = document.createElement("li");
    li.textContent = `🎄 ${person.name}`;
    participantList.appendChild(li);
  });

  updateAdminButtons();
}


// =========================================
// LISTEN FOR GAME STATUS CHANGES
// =========================================

function watchRoom() {
  if (stopGameListener) {
    stopGameListener();
  }

  stopGameListener = roomRef().onSnapshot(doc => {
    if (!doc.exists) {
      gameStatus = "not-created";

      showStatus(
        "The organizer has not opened the room yet. Please check back soon."
      );

      joinButton.disabled = true;
      nameInput.disabled = true;

      updateAdminButtons();
      return;
    }

    gameStatus = doc.data().status || "waiting";

    if (gameStatus === "waiting") {
      showStatus(
        "🎄 Registration is open! Add your name to join.",
        "success"
      );

      joinButton.disabled = false;
      nameInput.disabled = false;

    } else if (gameStatus === "shuffled") {
      showStatus(
        "🎁 The Secret Santa shuffle is complete! Registration is closed.",
        "success"
      );

      joinButton.disabled = true;
      nameInput.disabled = true;

    } else {
      showStatus("The Secret Santa room is currently unavailable.");

      joinButton.disabled = true;
      nameInput.disabled = true;
    }

    updateAdminButtons();

  }, error => {
    console.error(error);

    showStatus(
      "Could not read the room. Check your Firebase setup and security rules.",
      "error"
    );
  });
}


// =========================================
// LISTEN FOR PARTICIPANT CHANGES
// =========================================

function watchParticipants() {
  if (stopParticipantsListener) {
    stopParticipantsListener();
  }

  stopParticipantsListener = participantsRef().onSnapshot(
    renderParticipants,
    error => {
      console.error(error);

      showStatus(
        "Could not load participants. Check Firestore security rules.",
        "error"
      );
    }
  );
}


// =========================================
// LISTEN FOR CURRENT USER'S ASSIGNMENT
// =========================================

function watchMyAssignment() {
  if (stopAssignmentListener) {
    stopAssignmentListener();
  }

  if (!currentUser) return;

  stopAssignmentListener = assignmentsRef()
    .doc(currentUser.uid)
    .onSnapshot(async doc => {

      if (doc.exists) {
        recipientName.textContent = doc.data().recipientName;

        try {
          const participantDoc = await participantsRef()
            .doc(currentUser.uid)
            .get();

          if (participantDoc.exists) {
            ownName.textContent = `Hey ${participantDoc.data().name}!`;
            resultCard.classList.remove("hidden");
          }

        } catch (error) {
          console.error("Could not load your name:", error);
        }

      } else {
        resultCard.classList.add("hidden");
      }

    }, error => {
      console.warn("Assignment read error:", error);
    });
}


// =========================================
// PARTICIPANT REGISTRATION
// =========================================

joinForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    return showStatus(
      "Connecting… please try again in a moment.",
      "error"
    );
  }

  if (gameStatus !== "waiting") {
    return showStatus("Registration is closed.", "error");
  }

  const name = nameInput.value.trim().replace(/\s+/g, " ");

  if (name.length < 2) {
    return showStatus(
      "Please enter a name with at least 2 characters.",
      "error"
    );
  }

  setBusy(joinButton, true, "Joining…");

  try {
    const existing = await participantsRef()
      .doc(currentUser.uid)
      .get();

    if (existing.exists) {
      showStatus(
        "You have already joined this Secret Santa game.",
        "success"
      );

      nameInput.value = existing.data().name;
      return;
    }

    const duplicate = participantCache.some(
      p => (p.name || "").toLocaleLowerCase() === name.toLocaleLowerCase()
    );

    if (duplicate) {
      return showStatus(
        "That name is already on the list. Please add a distinguishing initial or surname.",
        "error"
      );
    }

    await participantsRef().doc(currentUser.uid).set({
      name,
      joinedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    nameInput.value = "";

    showStatus(
      `Welcome, ${name}! You're on the list. 🎄`,
      "success"
    );

  } catch (error) {
    console.error(error);

    showStatus(
      "Could not join. The room may not be initialized or registration may be closed.",
      "error"
    );

  } finally {
    setBusy(joinButton, false, "Join 🎁");
    updateAdminButtons();
  }
});


// =========================================
// ADMIN LOGIN
// =========================================

adminLoginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;

  try {
    await auth.signInWithEmailAndPassword(email, password);
    adminLoginForm.reset();

  } catch (error) {
    showStatus(
      `Admin sign-in failed: ${error.message}`,
      "error"
    );
  }
});


// =========================================
// INITIALIZE GAME ROOM
// =========================================

initializeButton.addEventListener("click", async () => {
  if (!isAdmin) return;

  try {
    const existing = await roomRef().get();

    if (existing.exists) {
      showStatus(
        "This room already exists. It will not be reset.",
        "error"
      );

      return;
    }

    await roomRef().set({
      status: "waiting",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdBy: currentUser.uid
    });

    showStatus(
      "Room initialized! You can now share the website link.",
      "success"
    );

  } catch (error) {
    console.error(error);

    showStatus(
      "Could not initialize the room. Check that ADMIN_UID and Firestore rules match.",
      "error"
    );
  }
});


// =========================================
// SHUFFLE SECRET SANTA PARTICIPANTS
// =========================================

shuffleButton.addEventListener("click", async () => {
  if (!isAdmin || gameStatus !== "waiting") return;

  const confirmed = window.confirm(
    `Shuffle ${participantCache.length} participants now? This cannot be undone.`
  );

  if (!confirmed) return;

  if (participantCache.length < 2) {
    showStatus(
      "At least two participants are required to start Secret Santa.",
      "error"
    );

    return;
  }

  setBusy(shuffleButton, true, "Shuffling…");

  try {
    const roomDoc = await roomRef().get();

    if (!roomDoc.exists || roomDoc.data().status !== "waiting") {
      throw new Error("The game has already started.");
    }

    const fresh = await participantsRef().get();

    const people = fresh.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    if (people.length < 2) {
      throw new Error("At least two participants are required.");
    }

    if (people.length > 450) {
      throw new Error(
        "This simple version supports up to 450 participants."
      );
    }

    const recipients = makeDerangement(people);
    const batch = db.batch();

    people.forEach(person => {
      const recipient = recipients.get(person.id);

      batch.set(assignmentsRef().doc(person.id), {
        recipientName: recipient.name,
        assignedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });

    batch.update(roomRef(), {
      status: "shuffled",
      shuffledAt: firebase.firestore.FieldValue.serverTimestamp(),
      participantCount: people.length
    });

    await batch.commit();

    showStatus(
      "🎉 Secret Santa has started! Everyone can now view their own recipient.",
      "success"
    );

  } catch (error) {
    console.error(error);

    showStatus(
      `Shuffle failed: ${error.message}`,
      "error"
    );

  } finally {
    setBusy(shuffleButton, false, "🎲 Start Secret Santa");
    updateAdminButtons();
  }
});


// =========================================
// RESET SECRET SANTA GAME
// =========================================

resetButton.addEventListener("click", async () => {
  if (!isAdmin) return;

  const confirmed = window.confirm(
    "This will delete ALL current participant names and Secret Santa assignments. Registration will reopen, and everyone must join again using their new names. Continue?"
  );

  if (!confirmed) return;

  setBusy(resetButton, true, "Resetting…");

  try {
    const [participants, assignments] = await Promise.all([
      participantsRef().get(),
      assignmentsRef().get()
    ]);

    const documents = [
      ...participants.docs,
      ...assignments.docs
    ];

    for (let i = 0; i < documents.length; i += 450) {
      const batch = db.batch();

      documents.slice(i, i + 450).forEach(doc => {
        batch.delete(doc.ref);
      });

      await batch.commit();
    }

    await roomRef().update({
      status: "waiting",
      participantCount: 0,
      resetAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    resultCard.classList.add("hidden");
    nameInput.value = "";

    showStatus(
      "🔄 Game reset successfully! Everyone can now join again with new names.",
      "success"
    );

  } catch (error) {
    console.error("Reset failed:", error);

    showStatus(
      `Reset failed: ${error.message}`,
      "error"
    );

  } finally {
    setBusy(resetButton, false, "🔄 Reset Game");
    updateAdminButtons();
  }
});


// =========================================
// GENERATE RANDOM ASSIGNMENT
// =========================================

function makeDerangement(people) {
  const recipients = [...people];
  let attempts = 0;

  do {
    for (let i = recipients.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [recipients[i], recipients[j]] =
        [recipients[j], recipients[i]];
    }

    attempts++;

    if (attempts > 10000) {
      throw new Error(
        "Could not create a valid shuffle. Please try again."
      );
    }

  } while (
    people.some(
      (person, index) => person.id === recipients[index].id
    )
  );

  return new Map(
    people.map((person, index) => [
      person.id,
      recipients[index]
    ])
  );
}


// =========================================
// ADMIN LOGOUT
// =========================================

logoutButton.addEventListener("click", async () => {
  await auth.signOut();
});


// =========================================
// UPDATE ADMIN CONTROLS
// =========================================

function updateAdminButtons() {
  initializeButton.disabled =
    !isAdmin || gameStatus !== "not-created";

  shuffleButton.disabled =
    !isAdmin ||
    gameStatus !== "waiting" ||
    participantCache.length < 2;

  resetButton.disabled =
    !isAdmin ||
    gameStatus === "not-created" ||
    (gameStatus === "waiting" && participantCache.length === 0);
}


// =========================================
// HANDLE AUTHENTICATION CHANGES
// =========================================

function onUserChanged(user) {
  currentUser = user;
  isAdmin = !!user && user.uid === ADMIN_UID;

  if (isAdmin) {
    adminControls.classList.remove("hidden");

    adminSignedIn.textContent =
      `Signed in as organizer (${user.email || "admin"}).`;

    adminLoginForm.classList.add("hidden");

  } else {
    adminControls.classList.add("hidden");
    adminLoginForm.classList.remove("hidden");
  }

  watchMyAssignment();
  updateAdminButtons();
}


// =========================================
// START FIREBASE
// =========================================

try {
  firebase.initializeApp(firebaseConfig);

  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged(user => {
    if (user) {
      onUserChanged(user);

    } else {
      auth.signInAnonymously().catch(error => {
        console.error("Anonymous sign-in:", error);

        showStatus(
          "Could not create a participant session. Check that Anonymous sign-in is enabled.",
          "error"
        );
      });
    }
  });

  watchRoom();
  watchParticipants();

} catch (error) {
  console.error(error);

  showStatus(
    "Firebase could not start. Double-check the configuration in app.js.",
    "error"
  );
}
