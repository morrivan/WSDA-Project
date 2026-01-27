$(function () {
  // Variabili globali
  let currentUser = null;
  let currentCredit = 0;
  let selectedBeverage = null;
  let selectedPrice = 0;
  let sugarAmount = 0;
  let isDispensing = false; // Flag per indicare se l'erogazione è in corso

  // IMPORTANTRE: usa la variabile DISTRIBUTOR_ID definita nell'html
  const DISTRIBUTOR_ID = window.DISTRIBUTOR_ID || "D001";

  console.log("JS: Dashboard distributore:", DISTRIBUTOR_ID);

  // Intervallo di polling per verificare l'utente connesso (ogni 15 secondi)
  const POLLING_INTERVAL = 5000;

  // 1. PRIMA DI TUTTO: Verifica che il distributore esista
  verifyDistributor();

  function verifyDistributor() {
    // Mostra ID nel loading screen
    $("#loading-distributor-id").text(DISTRIBUTOR_ID);

    $.ajax({
      url: `/api/distributor/${DISTRIBUTOR_ID}`,
      type: "GET",
      dataType: "json",
      success: function (response) {
        if (response.success) {
          console.log("Distributore trovato:", response);
          
          // Aggiorna le informazioni del distributore nella UI
          $("#location").text(response.location || "---");
          
          // Nascondi loading e mostra la dashboard
          $("#loading-container").addClass("hidden");
          $("#distributor-container").show();
          
          // Inizia il caricamento normale della dashboard
          initDashboard();
        } else {
          showDistributorNotFound();
        }
      },
      error: function (xhr, status, error) {
        console.error("Errore verifica distributore:", error);
        showDistributorNotFound();
      },
    });
  }

  function showDistributorNotFound() {
    $("#error-distributor-id").text(DISTRIBUTOR_ID);
    $("#loading-container").addClass("hidden");
    $("#error-container").removeClass("hidden");
  }

  function initDashboard() {
    // Inizializza la dashboard solo dopo aver verificato il distributore
    loadBeverages();

    // simula un tempo di attesa prima che si collega un utente
    setTimeout(checkConnectedUser, 2000);
    setInterval(checkConnectedUser, POLLING_INTERVAL);

    // Invia heartbeat ogni 60 secondi al servizio di monitoraggio Jakarta EE
    sendHeartbeat(); // Invia subito il primo heartbeat
    setInterval(sendHeartbeat, 60000);
  }

  /**
   * Invia heartbeat al servizio di monitoraggio Jakarta EE
   * per segnalare che il distributore è attivo
   */
  function sendHeartbeat() {
    // URL del servizio di monitoraggio Jakarta EE (porta 8081)
    const MONITORING_SERVICE_URL = "http://localhost:8081/wsda_monitoraggio_war_exploded/api/monitoring/heartbeat/" + DISTRIBUTOR_ID;
    
    $.ajax({
      url: MONITORING_SERVICE_URL,
      type: "POST",
      success: function (response) {
        console.log(`✓ Heartbeat inviato per ${DISTRIBUTOR_ID}`, response);
      },
      error: function (xhr, status, error) {
        console.error(`✗ Errore invio heartbeat per ${DISTRIBUTOR_ID}:`, error);
        // Non bloccare l'applicazione se il servizio di monitoraggio non è disponibile
      },
    });
  }

  function loadBeverages() {
    $.ajax({
      url: `/api/distributor/${DISTRIBUTOR_ID}/beverages`,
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

  function parseBeveragesData(xml) {
    const $xml = $(xml);
    const success = $xml.find("beveragesResponse").attr("success");

    if (success === "true") {
      const $beverages = $xml.find("beverage");
      const $grid = $("#beveragesGrid");

      $grid.empty();

      $beverages.each(function () {
        const id = $(this).attr("id");
        const name = $(this).find("name").text();
        const iconName = $(this).find("icon").text();
        const price = parseFloat($(this).find("price").text());
        const dispensingTime = parseInt($(this).find("dispensingTime").text()) || 8000;
        
        // Converti il nome dell'icona in emoji usando la funzione di mappatura
        const iconEmoji = getIconEmoji(iconName);

        const beverageCard = `
          <div class="beverage-card" 
               data-beverage="${id}" 
               data-price="${price.toFixed(2)}"
               data-dispensing-time="${dispensingTime}">
            <div class="beverage-icon">${iconEmoji}</div>
            <div class="beverage-name">${name}</div>
            <div class="beverage-price">€ ${price.toFixed(2)}</div>
          </div>
        `;

        $grid.append(beverageCard);
      });

      console.log(`Caricate ${$beverages.length} bevande dal database`);
    } else {
      const message = $xml.find("message").text() || "Nessuna bevanda disponibile";
      $("#beveragesGrid").html(
        `<div class="loading-beverages error">${message}</div>`
      );
    }
  }

  function checkConnectedUser() {
    $.ajax({
      url: `/api/distributor/${DISTRIBUTOR_ID}/connected-user`, // URL futuro
      // Per ora usa ancora il file statico:
      // url: "/xml/connected_user.xml",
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
        console.log("current credit: " + credito)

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

  function showMessage(text, type = "info", duration = 0) {
    $("#message")
      .removeClass("hidden show success error info")
      .addClass("show " + type)
      .html(text);

    if (duration > 0) {
      setTimeout(function () {
        $("#message").removeClass("show").addClass("hidden");
      }, duration);
    }
  }

  // per mostrare il messaggio riguardante l'erogazione della bevanda
  function showDispensingMessage(text, duration = 4000) {
    $("#dispensing-message").removeClass("hidden").addClass("show").html(text);

    $("html, body").animate(
      {
        scrollTop: $("#dispensing-message").offset().top - 20,
      },
      500
    );

    if (duration > 0) {
      setTimeout(function () {
        $("#dispensing-message").removeClass("show").addClass("hidden");
      }, duration);
    }
  }

  // Funzione per mostrare la barra di caricamento dell'erogazione
  function showDispensingProgress(durationMs, onComplete) {
    const $progress = $("#dispensing-progress");
    const $fill = $("#progressBarFill");
    const $time = $("#progressTime");

    // Mostra la barra
    $progress.removeClass("hidden");
    $fill.css("width", "0%");

    // Scroll verso la barra
    $("html, body").animate(
      {
        scrollTop: $progress.offset().top - 20,
      },
      300
    );

    const startTime = Date.now();
    const totalSeconds = Math.ceil(durationMs / 1000);

    // Aggiorna la barra ogni 100ms
    const intervalId = setInterval(function () {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / durationMs) * 100, 100);
      const remainingSeconds = Math.max(
        0,
        Math.ceil((durationMs - elapsed) / 1000)
      );

      $fill.css("width", progress + "%");
      $time.text(remainingSeconds + "s rimanenti");

      if (elapsed >= durationMs) {
        clearInterval(intervalId);
        $time.text("Completato!");

        // Nascondi la barra dopo un breve ritardo
        setTimeout(function () {
          $progress.addClass("hidden");
          $fill.css("width", "0%");

          // Esegui il callback se fornito
          if (typeof onComplete === "function") {
            onComplete();
          }
        }, 500);
      }
    }, 100);
  }

  function showUserConnected(user, credit) {
    $("#username").text(user.name + " " + user.surname);
    $("#credit").text("€ " + credit.toFixed(2));

    // Non riabilitare le sezioni se l'erogazione è in corso
    if (!isDispensing) {
      $(".beverages-section").removeClass("disabled");
      $(".sugar-section").removeClass("disabled");
      $(".purchase-section").removeClass("disabled");
    }

    $("#message").removeClass("show error").addClass("hidden");
    console.log(
      `Utente connesso: ${user.name} ${user.surname}. Credito disponibile: ${credit}`
    );
  }

  function showNoUserConnected() {
    currentUser = null;
    currentCredit = 0;

    $("#username").text("---");
    $("#credit").text("---");

    $(".beverages-section").addClass("disabled");
    $(".sugar-section").addClass("disabled");
    $(".purchase-section").addClass("disabled");

    $("#message")
      .text("In attesa di connessione utente...")
      .removeClass("hidden")
      .addClass("show");

    resetSelection();
  }

  $("#beveragesGrid").on("click", ".beverage-card", function () {
    if (!currentUser) {
      showMessage(
        "Nessun utente connesso. Avvicina la tessera al lettore.",
        "error",
        3000
      );
      return;
    }

    $(".beverage-card").removeClass("selected");

    $(this).addClass("selected");

    selectedBeverage = $(this).data("beverage");
    selectedPrice = parseFloat($(this).data("price"));

    updatePurchaseButton();
  });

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

  function updatePurchaseButton() {
    if (selectedBeverage && currentUser) {
      $("#purchaseBtn")
        .prop("disabled", false)
        .text("Acquista per € " + selectedPrice.toFixed(2));
    } else {
      $("#purchaseBtn").prop("disabled", true).text("Seleziona una bevanda");
    }
  }

  $("#purchaseBtn").on("click", function () {
    if (!currentUser) {
      showMessage("⚠️ Nessun utente connesso!", "error", 3000);
      return;
    }

    if (!selectedBeverage) {
      showMessage("⚠️ Seleziona prima una bevanda!", "error", 3000);
      return;
    }

    if (currentCredit < selectedPrice) {
      showMessage(
        "<strong>Credito insufficiente!</strong><br>" +
          "Credito disponibile: € " +
          currentCredit.toFixed(2) +
          "<br>" +
          "Costo bevanda: € " +
          selectedPrice.toFixed(2) +
          "<br>" +
          "Ricarica il tuo credito per continuare.",
        "error",
        5000
      );
      return;
    }

    const $selectedCard = $(".beverage-card.selected");
    const beverageName = $selectedCard.find(".beverage-name").text();
    const dispensingTime = parseInt($selectedCard.data("dispensing-time")) || 8000;

    // Disabilita il pulsante durante l'erogazione
    $("#purchaseBtn").prop("disabled", true).text("Verifica in corso...");

    // Imposta il flag di erogazione in corso
    isDispensing = true;

    // Disabilita la selezione dei prodotti e dello zucchero durante l'erogazione
    $(".beverages-section").addClass("disabled");
    $(".sugar-section").addClass("disabled");

    // FASE 1: Verifica la fattibilità dell'erogazione
    $.ajax({
      url: `/api/distributor/${DISTRIBUTOR_ID}/dispense/verify`,
      type: "POST",
      data: {
        customerId: currentUser.id,
        beverageId: selectedBeverage,
        sugarAmount: sugarAmount
      },
      success: function(verifyResponse) {
        if (verifyResponse.success) {
          console.log("Verifica completata, inizio erogazione fisica:", verifyResponse);
          
          // Aggiorna il testo del pulsante
          $("#purchaseBtn").text("Erogazione in corso...");
          
          // Usa il tempo di erogazione dalla risposta del server
          const actualDispensingTime = verifyResponse.dispensingTime || dispensingTime;
          
          // FASE 2: Mostra la barra di caricamento (simulazione erogazione fisica), al termine
          // della quale esegue la funzione callback messa come secondo parametro
          showDispensingProgress(actualDispensingTime, function () {
            // FASE 3: Al termine dell'erogazione fisica, completa l'acquisto nel database
            $.ajax({
              url: `/api/distributor/${DISTRIBUTOR_ID}/dispense/complete`,
              type: "POST",
              data: {
                customerId: currentUser.id,
                beverageId: selectedBeverage,
                sugarAmount: sugarAmount
              },
              success: function(completeResponse) {
                if (completeResponse.success) {
                  console.log("Erogazione completata e registrata:", completeResponse);
                  
                  // Mostra messaggio di successo
                  showDispensingMessage(
                    "<strong>" +
                      completeResponse.beverageName +
                      "</strong> erogato con " +
                      sugarAmount +
                      " cucchiaini di zucchero. " +
                      "Credito diminuito di <strong>€ " +
                      completeResponse.price.toFixed(2) +
                      "</strong>.",
                    4000
                  );

                  // Aggiorna il credito ricaricando i dati dell'utente
                  checkConnectedUser();

                  // Riabilita la selezione dei prodotti e dello zucchero
                  isDispensing = false;
                  $(".beverages-section").removeClass("disabled");
                  $(".sugar-section").removeClass("disabled");

                  resetSelection();
                } else {
                  // Errore nel completamento
                  showMessage("❌ " + (completeResponse.message || "Errore durante la registrazione dell'acquisto"), "error", 5000);
                  
                  // Riabilita tutto
                  isDispensing = false;
                  $(".beverages-section").removeClass("disabled");
                  $(".sugar-section").removeClass("disabled");
                  $("#purchaseBtn").prop("disabled", false).text("Acquista per € " + selectedPrice.toFixed(2));
                }
              },
              error: function(xhr, status, error) {
                console.error("Errore durante il completamento:", error);
                
                let errorMessage = "Errore durante la registrazione dell'acquisto";
                if (xhr.responseJSON && xhr.responseJSON.message) {
                  errorMessage = xhr.responseJSON.message;
                }
                
                showMessage("❌ " + errorMessage, "error", 5000);
                
                // Riabilita tutto
                isDispensing = false;
                $(".beverages-section").removeClass("disabled");
                $(".sugar-section").removeClass("disabled");
                $("#purchaseBtn").prop("disabled", false).text("Acquista per € " + selectedPrice.toFixed(2));
              }
            });
          });
        } else {
          // Errore nella verifica
          showMessage("❌ " + (verifyResponse.message || "Errore durante la verifica"), "error", 5000);
          
          // Riabilita tutto
          isDispensing = false;
          $(".beverages-section").removeClass("disabled");
          $(".sugar-section").removeClass("disabled");
          $("#purchaseBtn").prop("disabled", false).text("Acquista per € " + selectedPrice.toFixed(2));
        }
      },
      error: function(xhr, status, error) {
        console.error("Errore durante la verifica:", error);
        
        let errorMessage = "Errore durante la verifica";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMessage = xhr.responseJSON.message;
        }
        
        showMessage("❌ " + errorMessage, "error", 5000);
        
        // Riabilita tutto
        isDispensing = false;
        $(".beverages-section").removeClass("disabled");
        $(".sugar-section").removeClass("disabled");
        $("#purchaseBtn").prop("disabled", false).text("Acquista per € " + selectedPrice.toFixed(2));
      }
    });
  });

  function resetSelection() {
    selectedBeverage = null;
    selectedPrice = 0;
    sugarAmount = 0;

    $(".beverage-card").removeClass("selected");
    $("#sugarAmount").text("0");
    $("#purchaseBtn").prop("disabled", true).text("Seleziona una bevanda");
  }

  showNoUserConnected();
});
