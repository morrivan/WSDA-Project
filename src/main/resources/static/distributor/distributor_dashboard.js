let intervalId = null;
let debug = true;

let creditoModificato = false

function printDebug(obj) {
  if (debug) {
    console.log(obj);  
  }
}

$(document).ready(function () {
  startPolling();
  main()
});

$(window).on('beforeunload', function() {
  stopPolling();
})

function startPolling(interval = 5000) {
  // dopo 1 secondo, ed ogni 5 secondi (di default) farà il pooling dei dati dall'xml
  // ! da aggiornare con l'introduzione del backend
  setTimeout(loadUserData, 1000)

  if (intervalId) {
    clearInterval(intervalId)
  }
  intervalId = setInterval(loadUserData, interval)
}

function stopPolling() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}


function loadUserData() {
  $.ajax({
    url: "/xml/connected_user.xml",
    type: "GET",
    dataType: "xml",
    success: function (xml) {
      // Gestione namespace per userResponse
      const $response = $(xml).find("userResponse");
      const success = $response.attr("success") === "true";

      if (!success) {
        const message = $response.find("message").text();
        console.log(message || "Nessun utente trovato");
        updateUI(null)

        // custom trigger di jquery -> notifica che il credito è cambiato
        $(document).trigger('userDataUpdated', [null])
        return;
      }

      const $user = $response.find("user");
      const nome = $user.find("name").text();
      const cognome = $user.find("surname").text();
      const credito = $user.find("credito").text();

      const userData = {
        nome: nome,
        cognome: cognome,
        credito: parseFloat(credito),
      };

      console.log(`Utente connesso: ${nome} ${cognome} - Credito: €${credito}`);
      updateUI(userData);

      // trigger dell'evento con dati utente aggirnato
      $(document).trigger('userDataUpdated', [userData]);
    },
    error: function (xhr, status, error) {
      console.error("Errore nel caricamento dei dati utente:", error);
      updateUI(null)
      $(document).trigger('userDataUpdated', [null])
    },
  });
}

function updateUI(userData) {
  if (userData) {
    // Aggiorna l'interfaccia con i dati dell'utente
    $("#username").text(`${userData.nome} ${userData.cognome}`);
    // ! Togliere dopo backend
    // se il credito è stato modificato nel js, non lo aggiorna con quello dell'xml
    if (!creditoModificato) {
    $("#credit").text(`€${userData.credito.toFixed(2)}`);
    }
  } else {
    // Mostra messaggio "nessun utente connesso"
    $("#username").text("---");
    $("#credit").text("---");
  }
}

function main() {
  let selectedBeverage = null;
  let selectedPrice = 0;
  let sugarAmount = 0;
  let currentCredit = 0;
  let isPurchasing = false; // Flag per evitare acquisti multipli

  // ascolta gli eventi di userDataUpdated, ovvero quando cambiano i dati, tra cui il credito
  $(document).on("userDataUpdated", function (event, userData) {
    if (userData) {
      // ! funzione credito da sistemare
      if (!creditoModificato) {
        currentCredit = userData.credito;
      }
      printDebug(`Credito aggiornato: €${currentCredit.toFixed(2)}`);
      updatePurchaseButton()
    } else {
      currentCredit = 0;
      printDebug("Nessun utente connesso");
      updatePurchaseButton()
    }
  });

  // Elementi DOM
  const beverageCards = $(".beverage-card");
  const decreaseSugarBtn = $("#decreaseSugar");
  const increaseSugarBtn = $("#increaseSugar");
  const sugarAmountDisplay = $("#sugarAmount");
  const purchaseBtn = $("#purchaseBtn");
  const messageDiv = $("#message");
  const creditDisplay = $("#credit");

  // azioni di pre-elaborazione
  purchaseBtn.attr("disabled", true)

  printDebug(beverageCards);
  printDebug(decreaseSugarBtn);
  printDebug(increaseSugarBtn);
  printDebug(sugarAmountDisplay);
  printDebug(purchaseBtn);
  printDebug(messageDiv);
  printDebug(creditDisplay);

  // Gestione selezione bevanda
  beverageCards.each(function () {
    card = $(this);

    // click sulla carta selezionata
    card.on("click", function () {
      beverageCards.each(function () {
        $(this).removeClass("selected");
      });

      $(this).addClass("selected");
      // in seguito questi dati verrano presi dal db.
      // verranno mostrati sul distributore, ma i dati effettivi saranno fetchati dal db.
      // questo per evitare che modifiche dal browser alla pagina possono modificare il valore senza doverlo fare
      selectedBeverage = $(this).data("beverage");
      selectedPrice = parseFloat($(this).data("price"));
      printDebug(selectedBeverage);
      printDebug(selectedPrice);

      updatePurchaseButton();
    });
  });

  // gestione dello zucchero
  decreaseSugarBtn.on('click', function() {
    if (sugarAmount > 0) {
      sugarAmount--;
      sugarAmountDisplay.text(sugarAmount)
    }
  })

  increaseSugarBtn.on("click", function() {
    if (sugarAmount < 5) {
      sugarAmount++;
      sugarAmountDisplay.text(sugarAmount)
    }
  })

function updatePurchaseButton() {
    if (isPurchasing) {
      purchaseBtn.attr("disabled", true);
      purchaseBtn.text("Elaborazione in corso...");
      return;
    }

    if (!selectedBeverage) {
      purchaseBtn.attr("disabled", true);
      purchaseBtn.text("Seleziona una bevanda");
      return;
    }

    if (currentCredit < selectedPrice) {
      purchaseBtn.attr("disabled", true);
      purchaseBtn.text("Credito insufficiente");
      return;
    }

    purchaseBtn.attr("disabled", false);
    purchaseBtn.text(
      `Acquista ${selectedBeverage} - €${selectedPrice.toFixed(2)}`
    );
  }

  //gestione acquisto
  purchaseBtn.on("click", function() {
    if(!selectedBeverage || currentCredit < selectedPrice || isPurchasing) {
      return
    }

    // blocca pulsante durante elaborazione
    isPurchasing = true
    printDebug("bottone cliccato")
    updatePurchaseButton();

    // aggiorna il credo
    const newCredit = currentCredit - selectedPrice;
    creditoModificato = true
    printDebug(`Nuovo credito calcolato: €${newCredit.toFixed(2)}`)

    // ferma il pooling
    stopPolling()

    // mostra messaggio di successo
    let timeout = 5000
    showMessage(
      `Preparazione in corso: ${selectedBeverage} con ${sugarAmount} cucchiaino/i di zucchero. Buon caffè!`, type="success", timeout
    )

    setTimeout(function () {
      creditDisplay.text(`€${newCredit.toFixed(2)}`)
      currentCredit = newCredit
      isPurchasing = false
      startPolling()
    }, timeout)

  })

  function showMessage(text, type = "info", timeout = 5000) {
    messageDiv.text(text);
    messageDiv.addClass(`message ${type} show`)

    setTimeout(() => {
      messageDiv.removeClass("show")
    }, timeout)
  }
}

