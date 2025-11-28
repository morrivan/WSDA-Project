$(function () {
  // Variabili globali
  let currentUser = null;
  let currentCredit = 0;
  let selectedBeverage = null;
  let selectedPrice = 0;
  let sugarAmount = 0;

  // Intervallo di polling per verificare l'utente connesso (ogni 5 secondi)
  const POLLING_INTERVAL = 5000;

  // Inizializza il polling
  setTimeout(checkConnectedUser,2000)
  setInterval(checkConnectedUser, POLLING_INTERVAL);

  // Funzione per interrogare l'XML dell'utente connesso
  function checkConnectedUser() {
    $.ajax({
      url: "/xml/connected_user.xml",
      type: "GET",
      dataType: "xml",
      success: function (xml) {
        parseUserData(xml);
      },
      error: function (xhr, status, error) {
        console.error("Errore nel recupero dei dati utente:", error);
        showNoUserConnected();
      },
    });
  }

  // Funzione per parsare i dati XML dell'utente
  function parseUserData(xml) {
    const $xml = $(xml);
    const success = $xml.find("userResponse").attr("success");

    if (success === "true") {
      // Utente connesso - estrai i dati
      // Gestione namespace XML
      const $user = $xml.find("user");

      if ($user.length > 0) {
        const userId = $user.attr("id");
        const name = $user.find("name").text();
        const surname = $user.find("surname").text();
        const credito = parseFloat($user.find("credito").text());

        currentUser = {
          id: userId,
          name: name,
          surname: surname,
        };
        currentCredit = credito;

        // Aggiorna l'interfaccia con i dati dell'utente
        showUserConnected(currentUser, currentCredit);
      } else {
        showNoUserConnected();
      }
    } else {
      // Nessun utente connesso
      const message = $xml.find("message").text();
      console.log("Messaggio:", message);
      showNoUserConnected();
    }
  }

  // Mostra i dati dell'utente connesso
  function showUserConnected(user, credit) {
    $("#username").text(user.name + " " + user.surname);
    $("#credit").text("€ " + credit.toFixed(2));

    // Abilita la sezione bevande
    $(".beverages-section").removeClass("disabled");
    $(".sugar-section").removeClass("disabled");
    $(".purchase-section").removeClass("disabled");

    // Nascondi il messaggio di nessun utente
    $("#message").removeClass("show error").addClass("hidden");
    console.log(`Utente connesso: ${user.name} ${user.surname}. Credito disponibile: ${credit}`)
  }

  // Mostra che nessun utente è connesso
  function showNoUserConnected() {
    currentUser = null;
    currentCredit = 0;

    $("#username").text("---");
    $("#credit").text("---");

    // Disabilita la sezione bevande
    $(".beverages-section").addClass("disabled");
    $(".sugar-section").addClass("disabled");
    $(".purchase-section").addClass("disabled");

    // Mostra messaggio
    $("#message")
      .text("In attesa di connessione utente...")
      .removeClass("hidden")
      .addClass("show");

    // Reset selezione
    resetSelection();
  }

  // Gestione selezione bevanda
  $(".beverage-card").on("click", function () {
    if (!currentUser) {
      alert("Nessun utente connesso. Avvicina la tessera al lettore.");
      return;
    }

    // Rimuovi selezione precedente
    $(".beverage-card").removeClass("selected");

    // Seleziona la bevanda corrente
    $(this).addClass("selected");

    // Salva i dati della bevanda selezionata
    selectedBeverage = $(this).data("beverage");
    selectedPrice = parseFloat($(this).data("price"));

    // Aggiorna il pulsante di acquisto
    updatePurchaseButton();
  });

  // Gestione quantità zucchero
  $("#decreaseSugar").on("click", function () {
    if (sugarAmount > 0) {
      sugarAmount--;
      $("#sugarAmount").text(sugarAmount);
    }
  });

  $("#increaseSugar").on("click", function () {
    if (sugarAmount < 5) {
      sugarAmount++;
      $("#sugarAmount").text(sugarAmount);
    }
  });

  // Aggiorna il pulsante di acquisto
  function updatePurchaseButton() {
    if (selectedBeverage && currentUser) {
      $("#purchaseBtn")
        .prop("disabled", false)
        .text("Acquista per € " + selectedPrice.toFixed(2));
    } else {
      $("#purchaseBtn").prop("disabled", true).text("Seleziona una bevanda");
    }
  }

  // Gestione acquisto bevanda
  $("#purchaseBtn").on("click", function () {
    if (!currentUser) {
      alert("Nessun utente connesso!");
      return;
    }

    if (!selectedBeverage) {
      alert("Seleziona prima una bevanda!");
      return;
    }

    // Verifica credito sufficiente
    if (currentCredit < selectedPrice) {
      alert(
        "Credito insufficiente!\n\n" +
          "Credito disponibile: € " +
          currentCredit.toFixed(2) +
          "\n" +
          "Costo bevanda: € " +
          selectedPrice.toFixed(2) +
          "\n\n" +
          "Ricarica il tuo credito per continuare."
      );
      return;
    }

    // Calcola il nuovo credito
    const previousCredit = currentCredit;
    currentCredit = currentCredit - selectedPrice;

    // Formatta il nome della bevanda per la visualizzazione
    const beverageName = $(".beverage-card.selected .beverage-name").text();

    // Mostra alert con informazioni sull'erogazione
    alert(
      "☕ Bevanda in erogazione!\n\n" +
        "Bevanda: " +
        beverageName +
        "\n" +
        "Zucchero: " +
        sugarAmount +
        " cucchiaini\n\n" +
        "💰 Credito precedente: € " +
        previousCredit.toFixed(2) +
        "\n" +
        "💸 Costo bevanda: - € " +
        selectedPrice.toFixed(2) +
        "\n" +
        "💳 Nuovo credito: € " +
        currentCredit.toFixed(2)
    );

    // Aggiorna la visualizzazione del credito sulla pagina
    $("#credit").text("€ " + currentCredit.toFixed(2));

    // Animazione di conferma sul credito
    $("#credit").addClass("credit-updated");
    setTimeout(function () {
      $("#credit").removeClass("credit-updated");
    }, 1000);

    // Reset della selezione dopo l'acquisto
    resetSelection();
  });

  // Reset della selezione
  function resetSelection() {
    selectedBeverage = null;
    selectedPrice = 0;
    sugarAmount = 0;

    $(".beverage-card").removeClass("selected");
    $("#sugarAmount").text("0");
    $("#purchaseBtn").prop("disabled", true).text("Seleziona una bevanda");
  }

  // Inizializza lo stato iniziale (nessun utente connesso)
  showNoUserConnected();
});
