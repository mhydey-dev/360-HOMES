import {
  getFirestore,
  doc,
  getDoc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const localUser = localStorage.getItem("user");
const user = JSON.parse(localUser);

const PAYSTACK_SECRET_KEY = "sk_test_0775e0d880735ed5142463c710e664f71ddbc631";

let property;
const propertyId = new URL(location.href).searchParams.get("id");

const loading = document.getElementById("loading");
const propertyEl = document.getElementById("property");

async function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("I am done sleeping"), ms);
  });
}

async function listProperty() {
  const database = getFirestore();

  await updateDoc(doc(database, "properties", propertyId), {
    isPublic: true,
  });

  alert("Property listed");

  getProperty();
}

async function delistProperty() {
  const database = getFirestore();

  await updateDoc(doc(database, "properties", propertyId), {
    isPublic: false,
  });

  alert("Property delisted");

  getProperty();
}

async function transferProperty() {
  const database = getFirestore();

  await updateDoc(doc(database, "properties", propertyId), {
    uid: user.uid,
    isPublic: false,
  });

  alert("Your purchase was successful.");

  getProperty();
}

async function buyProperty() {
  const isPer600Radio = document.getElementById("per600Radio")?.checked;
  const isPer500Radio = document.getElementById("per500Radio")?.checked;
  const isPer300Radio = document.getElementById("per300Radio")?.checked;

  if (!isPer300Radio && !isPer500Radio && !isPer600Radio) {
    return alert("You must pick a SQM");
  }

  let amount = undefined;

  if (isPer600Radio) {
    amount = property.pricePer600;
  } else if (isPer500Radio) {
    amount = property.pricePer500;
  } else {
    amount = property.pricePer300;
  }

  try {
    const request = await fetch(
      `https://api.paystack.co/transaction/initialize`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },

        body: JSON.stringify({ email: user.email, amount }),
      }
    );

    const response = await request.json();

    const popup = new PaystackPop();
    popup.resumeTransaction(response.data.access_code);

    let status = undefined;

    do {
      status = await checkTxRef(response.data.reference);
    } while (!status || status == "abandoned");

    if (status == "success") {
      transferProperty();
    } else {
      alert("Failed transaction.");
    }
  } catch (error) {
    console.log(error);
  }
}

async function checkTxRef(txRef) {
  const request = await fetch(
    `https://api.paystack.co/transaction/verify/${txRef}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
    }
  );

  const response = await request.json();

  await sleep(2_000);

  return response.data.status;
}

async function getProperty() {
  loading.textContent = "Loading...";

  if (!propertyId) {
    loading.innerHTML = "No such property.";
    return;
  }

  const database = getFirestore();
  const docSnapshot = await getDoc(doc(database, "properties", propertyId));

  if (docSnapshot.exists()) {
    property = docSnapshot.data();
  }

  displayProperty();
}

function displayProperty() {
  if (!property) {
    loading.innerHTML = "No such property.";
    return;
  }

  propertyEl.innerHTML = `
  <div class="container">
          <div class="Poperty-details">
            <div><h1>Property Details</h1></div>
            <div class="Property-image">
              <img src="${property.imageURL}" alt="" />
            </div>
            <div class="Property-detail">
              <div>
                <h1>${property.name}</h1>
                <div class="Square-footage">
                  <p>₦ ${property.pricePer600 / 100} per 600 SQM</p>
                  |
                  <p>₦ ${property.pricePer500 / 100} per 500 SQM</p>
                  |
                  <p>₦ ${property.pricePer300 / 100} per 300 SQM</p>
                </div>
              </div>
              <div>
                <h1>Estate</h1>
                <p>Property Type</p>
              </div>
            </div>
            <div class="features">
              <h1>FEATURES</h1>
              <div class="feature1">
                <div class="feature">
                  <i class="${
                    property.hasSport
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>Arcade & Sport Centre</p>
                </div>
                
                <div class="feature">
                  <i class="${
                    property.hasFencing
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>Perimeter Fencing</p>
                </div>
                <div class="feature">
                  <i class="${
                    property.hasCCTV
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>CCTV</p>
                </div>
                <div class="feature">
                  <i class="${
                    property.hasElectricity
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>Electricity</p>
                </div>
                <div class="feature">
                  <i class="${
                    property.hasDrainage
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>Drainage</p>
                </div>
                <div class="feature">
                  <i class="${
                    property.hasSupermart
                      ? "fa-solid fa-square-check"
                      : "fa-solid fa-xmark"
                  }"></i>
                  <p>Supermart</p>
                </div>
              </div>
            </div>

            <div>
              <h1>DESCRIPTION</h1>
              <p>
                ${property.description}
              </p>
            </div>

            <section>
              <div class="prices">
                <input type="radio" name="price" id="per600Radio" />
                <label for="per600Radio">600 SQM</label>

                <input type="radio" name="price" id="per500Radio" />
                <label for="per500Radio">500 SQM</label>

                <input type="radio" name="price" id="per300Radio" />
                <label for="per300Radio">300 SQM</label>
              </div>
            </section>

            <div class="checkout-btn">
              ${
                property.uid != user.uid
                  ? `
                  <button id="checkout-btn">Checkout</button> 
                  <a href="mailto: ${user.email}"><button>
                    <i class="fa-regular fa-envelope" style="color: #1f1f1f;"></i></i> Contact us
                  </button>
                  </a>
                  `
                  : property.isPublic
                  ? `<button id="delist-property">Delist</button>`
                  : `<button id="list-property">List</button>`
              }
              
            </div>
          </div>
        </div>
  `;

  document.getElementById("checkout-btn")?.addEventListener("click", () => {
    buyProperty();
  });

  document.getElementById("list-property")?.addEventListener("click", () => {
    listProperty();
  });

  document.getElementById("delist-property")?.addEventListener("click", () => {
    delistProperty();
  });
}

getProperty();
