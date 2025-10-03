import {
  getFirestore,
  updateDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const SUPABASE_URL = "https://nzypkleklluzymgtqyfe.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56eXBrbGVrbGx1enltZ3RxeWZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2MDQxNzEsImV4cCI6MjA3MTE4MDE3MX0._UBIrfvGVl0p1Sojl74qAritk24SMzTs40YUn3cMvVQ";

const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.getElementById("logout")?.addEventListener("click", () => {
  localStorage.removeItem("user");
  location.href = "Signin.html";
});
document.getElementById("backTodashboard")?.addEventListener("click", () => {
  location.href = "dashboard.html";
});

let currentUser = localStorage.getItem("user");
const user = JSON.parse(currentUser);
const profileImage = document.getElementById("userimage");

const Profiler = document.getElementById("Profiler");

Profiler.addEventListener("change", async (e) => {
  const files = e.target.files;

  if (files.length) {
    const profileImage = document.getElementById("userimage");
    let reader = new FileReader();
    reader.readAsDataURL(files[0]);
    reader.addEventListener("load", (e) => {
      profileImage.src = e.target.result;
    });
    const profilePictureUrl = await uploadProfilePicture(
      user.username + Date.now().toString(),
      files[0]
    );

    updateUserPicture(profilePictureUrl);
  }
});

async function uploadProfilePicture(name, file) {
  const { data, error } = await sbClient.storage
    .from("real-estate")
    .upload(name, file, { upsert: true });

  if (error) {
    alert("Failed to upload image.");
    return null;
  }

  return `https://nzypkleklluzymgtqyfe.supabase.co/storage/v1/object/public/${data.fullPath}`;
}

async function updateUserPicture(profilePictureUrl) {
  const database = getFirestore();

  await updateDoc(doc(database, "users", user.uid), {
    profilePic: profilePictureUrl,
  });

  user.profilePic = profilePictureUrl;
  localStorage.setItem("user", JSON.stringify(user));
  profileImage.src = profilePictureUrl;
  console.log(profilePictureUrl);

  alert("Your profile has been updated");
}

function displayUser() {
  if (!currentUser) {
    alert("You have to login");
    location.href = "signin.html";
    return;
  }
  profileImage.src = user.profilePic || "human-icon";
}
displayUser();
