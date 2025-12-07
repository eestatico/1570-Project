const body = document.body;
const video = document.getElementById("garden-video");
const panelLogin = document.getElementById("panel-login");
const panelSignup = document.getElementById("panel-signup");

const elements = {
  navLogin: "nav-login",
  navSignup: "nav-signup",
  ctaStart: "cta-start",
  goSignup: "go-signup",
  goLogin: "go-login"
};

function showAuth() {
  body.classList.add("show-auth");
}

function showLogin() {
  panelLogin.style.display = "block";
  panelSignup.style.display = "none";
  showAuth();
}

function showSignup() {
  panelLogin.style.display = "none";
  panelSignup.style.display = "block";
  showAuth();
}

window.addEventListener("load", () => {
  body.classList.add("loaded");
  try { video.play(); } catch { }
  setTimeout(showLogin, 1000);
});

for (const key in elements) {
  const el = document.getElementById(elements[key]);
  if (el) {
    if (key.includes("Login")) el.addEventListener("click", showLogin);
    else if (key.includes("Signup") || key.includes("Start"))
      el.addEventListener("click", showSignup);
  }
}
