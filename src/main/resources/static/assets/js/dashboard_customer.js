// Stato dell'applicazione
let currentCredit = 8.5; // Valore fittizio
let isConnected = false;
let connectedDistributorId = null;
let selectedRechargeAmount = 0;

// Elementi DOM
const statusIndicator = document.getElementById("statusIndicator");
const statusTitle = document.getElementById("statusTitle");
const statusSubtitle = document.getElementById("statusSubtitle");
const connectionForm = document.getElementById("connectionForm");
const disconnectSection = document.getElementById("disconnectSection");
const distributorIdInput = document.getElementById("distributorId");
const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");
const rechargeOptions = document.querySelectorAll(".recharge-option");
const customAmountInput = document.getElementById("customAmount");
const rechargeBtn = document.getElementById("rechargeBtn");
const creditDisplay = document.getElementById("credit");
const messageDiv = document.getElementById("message");
const logoutBtn = document.getElementById("logoutBtn");

// Gestione connessione distributore
connectBtn.addEventListener("click", function () {
  const distributorId = distributorIdInput.value.trim().toUpperCase();

  if (!distributorId) {
    showMessage("Inserisci un ID distributore valido", "error");
    return;
  }

  // Simula connessione
  isConnected = true;
  connectedDistributorId = distributorId;

  // Aggiorna UI
  updateConnectionStatus();
  showMessage(`Connesso al distributore ${distributorId}`, "success");

  // Pulisci input
  distributorIdInput.value = "";
});

disconnectBtn.addEventListener("click", function () {
  // Simula disconnessione
  const oldId = connectedDistributorId;
  isConnected = false;
  connectedDistributorId = null;

  // Aggiorna UI
  updateConnectionStatus();
  showMessage(`Disconnesso dal distributore ${oldId}`, "info");
});

function updateConnectionStatus() {
  if (isConnected) {
    statusIndicator.classList.add("connected");
    statusTitle.textContent = `Connesso a ${connectedDistributorId}`;
    statusSubtitle.textContent =
      "Puoi ora effettuare acquisti dal distributore";
    connectionForm.classList.add("hidden");
    disconnectSection.classList.remove("hidden");
  } else {
    statusIndicator.classList.remove("connected");
    statusTitle.textContent = "Non connesso";
    statusSubtitle.textContent =
      "Inserisci l'ID di un distributore per connetterti";
    connectionForm.classList.remove("hidden");
    disconnectSection.classList.add("hidden");
  }
}

// Gestione ricarica credito
rechargeOptions.forEach((option) => {
  option.addEventListener("click", function () {
    // Rimuovi selezione precedente
    rechargeOptions.forEach((opt) => opt.classList.remove("selected"));

    // Seleziona questa opzione
    this.classList.add("selected");
    selectedRechargeAmount = parseFloat(this.dataset.amount);

    // Pulisci importo personalizzato
    customAmountInput.value = "";

    // Aggiorna pulsante
    updateRechargeButton();
  });
});

customAmountInput.addEventListener("input", function () {
  // Rimuovi selezione opzioni predefinite
  rechargeOptions.forEach((opt) => opt.classList.remove("selected"));

  // Aggiorna importo selezionato
  const customValue = parseFloat(this.value);
  selectedRechargeAmount = customValue > 0 ? customValue : 0;

  // Aggiorna pulsante
  updateRechargeButton();
});

function updateRechargeButton() {
  if (selectedRechargeAmount > 0) {
    rechargeBtn.disabled = false;
    rechargeBtn.textContent = `Ricarica € ${selectedRechargeAmount.toFixed(2)}`;
  } else {
    rechargeBtn.disabled = true;
    rechargeBtn.textContent = "Seleziona un importo";
  }
}

rechargeBtn.addEventListener("click", function () {
  if (selectedRechargeAmount <= 0) {
    return;
  }

  // Simula ricarica
  currentCredit += selectedRechargeAmount;
  creditDisplay.textContent = `€ ${currentCredit.toFixed(2)}`;

  // Mostra messaggio successo
  showMessage(
    `Ricarica di € ${selectedRechargeAmount.toFixed(
      2
    )} effettuata con successo!`,
    "success"
  );

  // Reset selezione
  rechargeOptions.forEach((opt) => opt.classList.remove("selected"));
  customAmountInput.value = "";
  selectedRechargeAmount = 0;
  updateRechargeButton();
});

// Gestione logout
logoutBtn.addEventListener("click", function () {
  if (confirm("Sei sicuro di voler uscire?")) {
    // In futuro, qui ci sarà il redirect alla pagina di login
    showMessage("Logout effettuato. Redirect alla pagina di login...", "info");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  }
});

// Funzione per mostrare messaggi
function showMessage(text, type = "info") {
  messageDiv.textContent = text;
  messageDiv.className = `message ${type} show`;

  setTimeout(() => {
    messageDiv.classList.remove("show");
  }, 5000);
}

// Inizializzazione
updateConnectionStatus();
updateRechargeButton();

// Validazione input distributore (solo maiuscole e numeri)
distributorIdInput.addEventListener("input", function (e) {
  this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});

// Validazione importo personalizzato
customAmountInput.addEventListener("input", function () {
  const value = parseFloat(this.value);
  if (value > 200) {
    this.value = 200;
  } else if (value < 0) {
    this.value = 0;
  }
});
