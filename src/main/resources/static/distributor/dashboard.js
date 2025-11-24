debug = true;

function printDebug(obj) {
  if (debug) {
    console.log(obj);
  }
}

function main() {
  let selectedBeverage = null;
  let selectedPrice = 0;
  let sugarAmount = 0;
  let currentCredit = 0;
  let isPurchasing = false; // Flag per evitare acquisti multipli

  // ! Variabile temporanea per l'aggiornamento del credito
  // Appena ci sarà il backend si dovrà sistemare
  let editCredit = false

  // ascolta gli eventi di userDataUpdated, ovvero quando cambiano i dati, tra cui il credito
  $(document).on("userDataUpdated", function (event, userData) {
    if (userData) {
      // ! funzione credito da sistemare
      if (!editCredit) {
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

  function updatePurchaseButton2() {
    if (selectedBeverage) {
      if (currentCredit >= selectedPrice) {
        purchaseBtn.removeAttr("disabled");
        purchaseBtn.text(
          `Acquista ${selectedBeverage} - ${selectedPrice.toFixed(2)}`
        );
      } else {
        purchaseBtn.attr("disabled");
        purchaseBtn.text("Credito insufficente");
      }
    } else {
      purchaseBtn.attr("disabled");
      purchaseBtn.text("Seleziona una bevanda");
    }
  }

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
    editCredit = true
    printDebug(`Nuovo credito calcolato: €${newCredit.toFixed(2)}`)

    creditDisplay.text(newCredit)

    // mostra messaggio di successo
    showMessage(
      `Preparazione in corso: ${selectedBeverage} con ${sugarAmount} cucchiaino/i di zucchero. Buon caffè!`, "success"
    )
  })

  function showMessage(text, type = "info", timeout = 5000) {
    messageDiv.text(text);
    messageDiv.addClass(`message ${type} show`)

    setTimeout(() => {
      messageDiv.removeClass("show")
    }, timeout)
  }

}

$(document).ready(function () {
  main();
});
