import {
  getFirestore,
  collection,
  where,
  query,
  getDocs,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const properties = [];
const propertiesList = document.getElementById("properties-list");

document.getElementById("search-bar1").addEventListener("input", (e) => {
  displayProperties(e.target.value.trim());
});

document.getElementById("search-bar2").addEventListener("input", (e) => {
  displayProperties(e.target.value.trim());
});

function displayUser() {
  let currentUser = localStorage.getItem("user");

  if (!currentUser) {
    alert("You have to login");
    location.href = "signin.html";
    return;
  }
  const user = JSON.parse(currentUser);
  const profileImage = document.getElementById("userimage");

  profileImage.src = user.profilepic || "human-icon";
}
displayUser();

async function getProperties() {
  const database = getFirestore();

  const q = query(
    collection(database, "properties"),
    where("isPublic", "==", true)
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
