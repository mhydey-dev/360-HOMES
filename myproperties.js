import {
  getFirestore,
  collection,
  where,
  query,
  getDocs,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

document.getElementById("logout")?.addEventListener("click", () => {
  localStorage.removeItem("user");
  location.href = "Signin.html";
});

const properties = [];
const propertiesList = document.getElementById("properties-list");

let currentUser = localStorage.getItem("user");
const user = JSON.parse(currentUser);
const profileImage = document.getElementById("userimage");

function displayUser() {
  if (!currentUser) {
    alert("You have to login");
    location.href = "signin.html";
    return;
  }
  profileImage.src = user.profilePic || "human-icon";
}
displayUser();

document.getElementById("search-bar1").addEventListener("input", (e) => {
  displayProperties(e.target.value.trim());
});

async function getProperties() {
  const database = getFirestore();

  const localUser = localStorage.getItem("user");
  if (!localUser) {
    return;
  }

  const user = JSON.parse(localUser);

  document.getElementById("welcome").textContent = `Welcome, ${user.username
    ?.charAt(0)
    ?.toUpperCase()}${user.username.substring(1)}`;

  const q = query(
    collection(database, "properties"),
    where("uid", "==", user.uid)
  );

  const querySnapshot = await getDocs(q);

  querySnapshot.forEach((doc) => {
    properties.push({ id: doc.id, ...doc.data() });
  });

  displayProperties();
}

function displayProperties(filtervalue) {
  propertiesList.innerHTML = "";
  let filteredproperties = properties;
  if (filtervalue) {
    filteredproperties = properties.filter((p) =>
      p.name.toLowerCase().includes(filtervalue.toLowerCase())
    );
  }
  for (let index = 0; index < filteredproperties.length; index++) {
    propertiesList.innerHTML += `  
      <div class="Property">
        <div><img src="${filteredproperties[index].imageURL}" alt="" /></div>
        <div class="Property-info">
          <h1>${filteredproperties[index].name}</h1>
          <div class="Property-price">
            <p>₦ ${filteredproperties[index].pricePer600}</p>
            <div class="SQM">600 SQM</div>
          </div>
          <div class="Property-price">
            <p>₦ ${filteredproperties[index].pricePer500}</p>
            <div class="SQM">500 SQM</div>
          </div>
          <div class="Property-price">
            <p>₦ ${filteredproperties[index].pricePer300}</p>
            <div class="SQM">300 SQM</div>
          </div>
          <a href="Checkout.html?id=${filteredproperties[index].id}"><button>VIEW DETAILS</button></a>
        </div>
      </div>
    `;
  }
}

getProperties();
