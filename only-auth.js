async function onlyAuth() {
  const localUser = localStorage.getItem("user");

  if (localUser) {
    const user = JSON.parse(localUser);
    if (!user.uid) {
      location.href = "Signin.html";
    }
  } else {
    location.href = "Signin.html";
  }
}

onlyAuth();
