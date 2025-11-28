$(function () {
  // Variabili globali
  let currentUser = null;
  let currentCredit = 0;
  let selectedBeverage = null;
  let selectedPrice = 0;
  let sugarAmount = 0;

  // Intervallo di polling per verificare l'utente connesso (ogni 5 secondi)
  const POLLING_INTERVAL = 5000;

  // Carica le bevande all'avvio
  loadBeverages();

  // Inizializza il polling
  setTimeout(checkConnectedUser,2000)
  setInterval(checkConnectedUser, POLLING_INTERVAL);

  // Funzione per caricare le bevande dal file XML
  function loadBeverages() {
    $.ajax({
      url: "/xml/beverages.xml",
      type: "GET",
      dataType: "xml",
      success: function (xml) {
        parseBeveragesData(xml);
      },
      error: function (xhr, status, error) {
        console.error("Errore nel caricamento delle bevande:", error);
        $("#beveragesGrid").html(
          '<div class="loading-beverages error">Errore nel caricamento delle bevande</div>'
        );
      },
    });
  }

  // Funzione per parsare i dati XML delle bevande
  function parseBeveragesData(xml) {
    const $xml = $(xml);
    const success = $xml.find("beveragesResponse").attr("success");

    if (success === "true") {
      const $beverages = $xml.find("beverage");
      const $grid = $("#beveragesGrid");

      // Svuota il container
      $grid.empty();

      // Crea una card per ogni bevanda
      $beverages.each(function () {
        const id = $(this).attr("id");
        const name = $(this).find("name").text();
        const icon = $(this).find("icon").text();
        const price = parseFloat($(this).find("price").text());

        const beverageCard = `
          <div class="beverage-card" data-beverage="${id}" data-price="${price.toFixed(2)}">
            <div class="beverage-icon">${icon}</div>
            <div class="beverage-name">${name}</div>
            <div class="beverage-price">€ ${price.toFixed(2)}</div>
          </div>
        `;

        $grid.append(beverageCard);
      });

      console.log(`Caricate ${$beverages.length} bevande`);
    } else {
      $("#beveragesGrid").html(
        '<div class="loading-beverages error">Nessuna bevanda disponibile</div>'
      );
    }
  }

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

  // Funzione helper per mostrare messaggi nel div #message
  function showMessage(text, type = "info", duration = 0) {
    $("#message")
      .removeClass("hidden show success error info")
      .addClass("show " + type)
      .html(text);

    // Se duration > 0, nascondi il messaggio dopo il tempo specificato
    if (duration > 0) {
      setTimeout(function () {
        $("#message").removeClass("show").addClass("hidden");
      }, duration);
    }
  }

  // Funzione helper per mostrare il messaggio di erogazione (div separato)
  function showDispensingMessage(text, duration = 4000) {
    $("#dispensing-message")
      .removeClass("hidden")
      .addClass("show")
      .html(text);

    // Scroll animato verso il messaggio di erogazione
    $("html, body").animate(
      {
        scrollTop: $("#dispensing-message").offset().top - 20,
      },
      500
    );

    // Nascondi il messaggio dopo il tempo specificato
    if (duration > 0) {
      setTimeout(function () {
        $("#dispensing-message").removeClass("show").addClass("hidden");
      }, duration);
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

  // Gestione selezione bevanda (event delegation per elementi caricati dinamicamente)
  $("#beveragesGrid").on("click", ".beverage-card", function () {
    if (!currentUser) {
      showMessage("⚠️ Nessun utente connesso. Avvicina la tessera al lettore.", "error", 3000);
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
      showMessage("⚠️ Nessun utente connesso!", "error", 3000);
      return;
    }

    if (!selectedBeverage) {
      showMessage("⚠️ Seleziona prima una bevanda!", "error", 3000);
      return;
    }

    // Verifica credito sufficiente
    if (currentCredit < selectedPrice) {
      showMessage(
        "❌ <strong>Credito insufficiente!</strong><br>" +
          "Credito disponibile: € " + currentCredit.toFixed(2) + "<br>" +
          "Costo bevanda: € " + selectedPrice.toFixed(2) + "<br>" +
          "Ricarica il tuo credito per continuare.",
        "error",
        5000
      );
      return;
    }

    // Calcola il nuovo credito
    const previousCredit = currentCredit;
    currentCredit = currentCredit - selectedPrice;

    // Formatta il nome della bevanda per la visualizzazione
    const beverageName = $(".beverage-card.selected .beverage-name").text();

    // Mostra messaggio di erogazione (in un div separato per non essere sovrascritto dal polling)
    showDispensingMessage(
      "<strong>" + beverageName + "</strong> in erogazione con " + sugarAmount + " cucchiaini di zucchero. " +
        "Credito diminuito di <strong>€ " + selectedPrice.toFixed(2) + "</strong>.",
      4000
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
