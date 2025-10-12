import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
  getFirestore,
  setDoc,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

document.getElementById("view-city")?.addEventListener("click", () => {
  signUp();
});

document.getElementById("sign-up-button")?.addEventListener("click", () => {
  signUp();
});

document.getElementById("sign-in-button")?.addEventListener("click", () => {
  signIn();
});
document.getElementById("reset-button")?.addEventListener("click", () => {
  resetPassword();
});

const emailRegex = /^[a-zA-Z0-9][-\w.+]+@[a-zA-Z]{1,}(.[a-zA-Z]{2,4}){1,3}$/;
const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/;

const eyeicon = document.getElementById("eye-icon");
const password = document.getElementById("password-input");
const eyeiconConfirm = document.getElementById("eye-icon-confirm");
const confirmpassword = document.getElementById("confirm-password-input");
eyeicon?.addEventListener("click", () => {
  const isHidden = password.type === "password";
  password.type = isHidden ? "text" : "password";
  eyeicon.src = isHidden ? "eye-open.png" : "eye-close.png";
});
eyeiconConfirm?.addEventListener("click", () => {
  const isHidden = confirmpassword.type === "password";
  confirmpassword.type = isHidden ? "text" : "password";
  eyeiconConfirm.src = isHidden ? "eye-open.png" : "eye-close.png";
});

async function resetPassword() {
  const auth = getAuth();
  let email;

  email = document.getElementById("email-input")?.value?.trim();

  if (!email) {
    alert("kindly input your email");
  } else {
    sendPasswordResetEmail(auth, email)
      .then(() => {
        alert(
          "Information to reset your password has been sent to your email... kindly check your INBOX or SPAM"
        );
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
      });
  }
}

async function signUp() {
  const auth = getAuth();
  const database = getFirestore();

  const signUpBtn = document.getElementById("sign-up-button");
  const originalText = signUpBtn.innerText;

  let email, password, comfirmPassword, username;

  email = document.getElementById("email-input")?.value?.trim();
  password = document.getElementById("password-input")?.value?.trim();
  comfirmPassword = document
    .getElementById("confirm-password-input")
    ?.value?.trim();
  username = document.getElementById("username-input")?.value?.trim();

  if (!username || !password || !comfirmPassword) {
    return alert("All fields are mandatory");
  }

  if (password !== comfirmPassword) {
    return alert("Password and confirm password does not match");
  }

  if (!emailRegex.test(email)) {
    return alert("Enter a valid email address.");
  }

  if (!strongPasswordRegex.test(password)) {
    return alert(
      "Use at least One Uppercase, One Lowercase, a digit, a special character & must be greater than 8 Characters"
    );
  }
  signUpBtn.disabled = true;
  signUpBtn.innerText = "Signing up...";

  try {
    const firebaseUser = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await setDoc(doc(database, "users", firebaseUser.user.uid), {
      username,
      email,
    });

    location.href = "Signin.html";
  } catch (error) {
    alert(error?.message || "Unkwown error");
  } finally {
    signUpBtn.disabled = false;
    signUpBtn.innerText = originalText;
  }
}

async function signIn() {
  const auth = getAuth();
  const database = getFirestore();

  const signInBtn = document.getElementById("sign-in-button");
  const originalText = signInBtn.innerText;

  let email, password;

  email = document.getElementById("email-input")?.value?.trim();
  password = document.getElementById("password-input")?.value?.trim();

  if (!emailRegex.test(email)) {
    return alert("Enter a valid email address.");
  }

  if (!strongPasswordRegex.test(password)) {
    return alert("Wrong Password");
  }
  signInBtn.disabled = true;
  signInBtn.innerText = "Loading...";

  try {
    const firebaseUser = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const docSnapshot = await getDoc(
      doc(database, "users", firebaseUser.user.uid)
    );

    if (docSnapshot.exists()) {
      const user = docSnapshot.data();
      localStorage.setItem(
        "user",
        JSON.stringify({ uid: firebaseUser.user.uid, ...user })
      );
      location.href = "dashboard.html";
    } else {
      alert("No such user!");
    }
  } catch (error) {
    alert(error?.message || "Unkwown error");
  } finally {
    signInBtn.disabled = false;
    signInBtn.innerText = originalText;
  }
}
