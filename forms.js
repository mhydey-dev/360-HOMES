import {
  getFirestore,
  addDoc,
  collection,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const SUPABASE_URL = "https://nzypkleklluzymgtqyfe.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56eXBrbGVrbGx1enltZ3RxeWZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2MDQxNzEsImV4cCI6MjA3MTE4MDE3MX0._UBIrfvGVl0p1Sojl74qAritk24SMzTs40YUn3cMvVQ";

const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let files = [];

document.getElementById("form-image").addEventListener("change", (ev) => {
  files = ev.target.files;

  if (!files.length) {
    return;
  }

  displayImage(files[0]);
});

document.getElementById("add-property-btn").addEventListener("click", () => {
  addProperty();
});

async function uploadImage(name, file) {
  const { data, error } = await sbClient.storage
    .from("real-estate")
    .upload(name, file, { upsert: true });

  if (error) {
    alert("Failed to upload image.");
    return null;
  }

  return `https://nzypkleklluzymgtqyfe.supabase.co/storage/v1/object/public/${data.fullPath}`;
}

async function addProperty() {
  const database = getFirestore();

  const localUser = localStorage.getItem("user");
  if (!localUser || !files.length) {
    return;
  }

  const user = JSON.parse(localUser);

  const name = document.getElementById("form-name")?.value?.trim();
  const description = document
    .getElementById("form-description")
    ?.value?.trim();
  const pricePer300 = document
    .getElementById("form-price-per-300")
    ?.value?.trim();
  const pricePer500 = document
    .getElementById("form-price-per-500")
    ?.value?.trim();
  const pricePer600 = document
    .getElementById("form-price-per-600")
    ?.value?.trim();
  const hasCCTV = document.getElementById("form-cctv")?.checked;
  const hasFencing = document.getElementById("form-fencing")?.checked;
  const hasElectricity = document.getElementById("form-electricity")?.checked;
  const hasDrainage = document.getElementById("form-drainage")?.checked;
  const hasSupermart = document.getElementById("form-supermart")?.checked;
  const hasSport = document.getElementById("form-sport")?.checked;

  try {
    const imageURL = await uploadImage(
      `${user.uid}/${files[0].name}`,
      files[0]
    );
    console.log(imageURL);

    if (!imageURL) return;

    await addDoc(collection(database, "properties"), {
      uid: user.uid,
      name,
      description,
      imageURL,
      pricePer300: pricePer300 * 100,
      pricePer500: pricePer500 * 100,
      pricePer600: pricePer600 * 100,
      hasCCTV,
      hasFencing,
      hasElectricity,
      hasDrainage,
      hasSupermart,
      hasSport,
    });

    location.href = "myproperties.html";
  } catch (error) {
    console.log(error);
  }
}

function displayImage(file) {
  const preview = document.getElementById("form-image-preview");
  const previewURL = URL.createObjectURL(file);
  preview.src = previewURL;
}
