// Stato dell'applicazione
let selectedBeverage = null;
let selectedPrice = 0;
let sugarAmount = 0;
let currentCredit = 15.5; // Valore fittizio

// Elementi DOM
const beverageCards = document.querySelectorAll(".beverage-card");
const decreaseSugarBtn = document.getElementById("decreaseSugar");
const increaseSugarBtn = document.getElementById("increaseSugar");
const sugarAmountDisplay = document.getElementById("sugarAmount");
const purchaseBtn = document.getElementById("purchaseBtn");
const messageDiv = document.getElementById("message");
const creditDisplay = document.getElementById("credit");

// Gestione selezione bevanda
beverageCards.forEach((card) => {
  card.addEventListener("click", function () {
    // Rimuovi selezione precedente
    beverageCards.forEach((c) => c.classList.remove("selected"));

    // Seleziona questa bevanda
    this.classList.add("selected");
    selectedBeverage = this.dataset.beverage;
    selectedPrice = parseFloat(this.dataset.price);

    // Aggiorna pulsante acquisto
    updatePurchaseButton();
  });
});

// Gestione zucchero
decreaseSugarBtn.addEventListener("click", function () {
  if (sugarAmount > 0) {
    sugarAmount--;
    sugarAmountDisplay.textContent = sugarAmount;
  }
});

increaseSugarBtn.addEventListener("click", function () {
  if (sugarAmount < 5) {
    // Limite massimo di 5 cucchiaini
    sugarAmount++;
    sugarAmountDisplay.textContent = sugarAmount;
  }
});

// Aggiorna stato pulsante acquisto
function updatePurchaseButton() {
  if (selectedBeverage) {
    if (currentCredit >= selectedPrice) {
      purchaseBtn.disabled = false;
      purchaseBtn.textContent = `Acquista ${selectedBeverage.replace(
        "-",
        " "
      )} - € ${selectedPrice.toFixed(2)}`;
    } else {
      purchaseBtn.disabled = true;
      purchaseBtn.textContent = "Credito insufficiente";
    }
  } else {
    purchaseBtn.disabled = true;
    purchaseBtn.textContent = "Seleziona una bevanda";
  }
}

// Gestione acquisto
purchaseBtn.addEventListener("click", function () {
  if (!selectedBeverage || currentCredit < selectedPrice) {
    return;
  }

  // Simula acquisto
  currentCredit -= selectedPrice;
  creditDisplay.textContent = `€ ${currentCredit.toFixed(2)}`;

  // Mostra messaggio di successo
  showMessage(
    `Preparazione in corso: ${selectedBeverage.replace(
      "-",
      " "
    )} con ${sugarAmount} cucchiaino/i di zucchero. Buon caffè!`,
    "success"
  );

  // Reset selezione
  setTimeout(() => {
    beverageCards.forEach((c) => c.classList.remove("selected"));
    selectedBeverage = null;
    selectedPrice = 0;
    sugarAmount = 0;
    sugarAmountDisplay.textContent = "0";
    updatePurchaseButton();
  }, 3000);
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
updatePurchaseButton();
