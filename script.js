
// ==========================================
// CONFIGURAÇÃO DO GOOGLE
// ==========================================

const GOOGLE_CLIENT_ID =
  "384367311240-ig4n4ddggg5vehcggqstcucg2os9bsa8.apps.googleusercontent.com";

let googleIdToken = null;
let usuarioAutenticado = false;

// ==========================================
// ELEMENTOS HTML
// ==========================================

const openLogin = document.getElementById("openLogin");
const closeModal = document.getElementById("closeModal");

const loginModal = document.getElementById("loginModal");
const googleButton = document.getElementById("googleButton");

const accountTitle = document.getElementById("accountTitle");
const accountDescription = document.getElementById("accountDescription");
const accountBox = document.getElementById("accountBox");

const bookingForm = document.getElementById("bookingForm");
const submitButton = document.getElementById("submitButton");

const todayButton = document.getElementById("todayButton");
const otherDayButton = document.getElementById("otherDayButton");

const todaySchedule = document.getElementById("todaySchedule");
const otherDaySchedule = document.getElementById("otherDaySchedule");

const timeToday = document.getElementById("timeToday");
const dateOther = document.getElementById("dateOther");
const timeOther = document.getElementById("timeOther");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const serviceInput = document.getElementById("service");

// ==========================================
// ABRIR MODAL
// ==========================================

openLogin.addEventListener("click", () => {
  if (!usuarioAutenticado) {
    loginModal.hidden = false;
  }
});

// ==========================================
// FECHAR MODAL
// ==========================================

closeModal.addEventListener("click", () => {
  loginModal.hidden = true;
});

// FECHAR CLICANDO FORA

loginModal.addEventListener("click", (event) => {
  if (event.target === loginModal) {
    loginModal.hidden = true;
  }
});

// FECHAR COM ESC

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    loginModal.hidden = true;
  }
});

// ==========================================
// INICIAR GOOGLE LOGIN
// ==========================================

window.addEventListener("load", () => {
  if (!window.google || !window.google.accounts) {
    googleButton.textContent = "Google não carregou. Atualize a página.";
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: receberLoginGoogle,
  });

  google.accounts.id.renderButton(googleButton, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "rectangular",
    width: 280,
  });
});

// ==========================================
// AGENDAMENTO PARA HOJE
// ==========================================

todayButton.addEventListener("click", () => {
  todaySchedule.hidden = false;
  otherDaySchedule.hidden = true;

  timeToday.disabled = false;

  dateOther.disabled = true;
  timeOther.disabled = true;

  timeToday.required = true;
  dateOther.required = false;
  timeOther.required = false;

  timeOther.value = "";
  dateOther.value = "";

  todayButton.classList.add("active");
  otherDayButton.classList.remove("active");

  verificarFormulario();
});

// ==========================================
// AGENDAMENTO PARA OUTRO DIA
// ==========================================

otherDayButton.addEventListener("click", () => {
  todaySchedule.hidden = true;
  otherDaySchedule.hidden = false;

  timeToday.disabled = true;

  dateOther.disabled = false;
  timeOther.disabled = false;

  timeToday.required = false;
  dateOther.required = true;
  timeOther.required = true;

  timeToday.value = "";

  todayButton.classList.remove("active");
  otherDayButton.classList.add("active");

  verificarFormulario();
});

// ==========================================
// DATA MÍNIMA: AMANHÃ
// ==========================================

const tomorrow = new Date();

tomorrow.setDate(tomorrow.getDate() + 1);

const year = tomorrow.getFullYear();
const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
const day = String(tomorrow.getDate()).padStart(2, "0");

dateOther.min = `${year}-${month}-${day}`;

// ==========================================
// FORMULÁRIO DE AGENDAMENTO
// ==========================================

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!usuarioAutenticado) {
    alert("Entre com sua conta Google primeiro.");
    return;
  }

  let selectedDate = "";
  let selectedTime = "";

  if (todayButton.classList.contains("active")) {
    selectedDate = "Hoje";
    selectedTime = timeToday.value;
  } else if (otherDayButton.classList.contains("active")) {
    selectedDate = dateOther.value;
    selectedTime = timeOther.value;
  }

  if (!selectedDate || !selectedTime) {
    alert("Escolha uma data e um horário.");
    return;
  }

  alert(
    "Demonstração do BarberFlow!\n\n" +
      "Nome: " + nameInput.value + "\n" +
      "Telefone: " + phoneInput.value + "\n" +
      "Serviço: " + serviceInput.value + "\n" +
      "Data: " + selectedDate + "\n" +
      "Horário: " + selectedTime + "\n\n" +
      "O agendamento ainda não foi salvo."
  );
});

// ==========================================
// VERIFICAR FORMULÁRIO
// ==========================================

function verificarFormulario() {
  const contaLiberada = usuarioAutenticado;

  const dadosPreenchidos =
    nameInput.value.trim() !== "" &&
    phoneInput.value.trim() !== "" &&
    serviceInput.value !== "";

  let agendamentoPreenchido = false;

  if (todayButton.classList.contains("active")) {
    agendamentoPreenchido = timeToday.value !== "";
  } else if (otherDayButton.classList.contains("active")) {
    agendamentoPreenchido =
      dateOther.value !== "" && timeOther.value !== "";
  }

  submitButton.disabled = !(
    contaLiberada &&
    dadosPreenchidos &&
    agendamentoPreenchido
  );
}

// ==========================================
// VERIFICAR QUANDO OS CAMPOS MUDAM
// ==========================================

bookingForm.addEventListener("input", verificarFormulario);
bookingForm.addEventListener("change", verificarFormulario);

// ==========================================
// VALORES DOS INPUTS
// ==========================================

const nome = nameInput.value;
const telefone = phoneInput.value;
const servico = serviceInput.value;

const horarioHoje = timeToday.value;
const dataOutroDia = dateOther.value;
const horarioOutroDia = timeOther.value;

// ==========================================
// RECEBER INFORMAÇÕES DO GOOGLE
// ==========================================

function receberLoginGoogle(response) {

  // TOKEN DO GOOGLE
  const token = response.credential;

  googleIdToken = token;

  // DECODIFICAR TOKEN

  const parteToken = token.split(".")[1];

  const base64 = parteToken
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const bytes = Uint8Array.from(
    atob(base64),
    caractere => caractere.charCodeAt(0)
  );

  const payload = JSON.parse(
    new TextDecoder().decode(bytes)
  );

  // INFORMAÇÕES DO USUÁRIO

  const googleId = payload.sub;
  const email = payload.email;
  const nomeGoogle = payload.name;
  const foto = payload.picture;
  const emailVerificado = payload.email_verified;

  // MOSTRAR INFORMAÇÕES NO CONSOLE

  console.log("TOKEN:", token);
  console.log("GOOGLE ID:", googleId);
  console.log("EMAIL:", email);
  console.log("NOME:", nomeGoogle);
  console.log("FOTO:", foto);
  console.log("EMAIL VERIFICADO:", emailVerificado);

  console.log("TODOS OS DADOS DO GOOGLE:", payload);
}
