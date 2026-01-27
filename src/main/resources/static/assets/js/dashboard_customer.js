$(function () {
  let userData = null;
  let connectedDistributor = null;
  let selectedAmount = null;

  function showMessage(text, type = "info", duration = 0) {
    $("#message")
      .removeClass("show success error info")
      .addClass("show " + type)
      .html(text);

    // Scroll animato verso il messaggio
    $("html, body").animate(
      {
        scrollTop: $("#message").offset().top - 20,
      },
      300
    );

    // Se duration > 0, nascondi il messaggio dopo il tempo specificato
    if (duration > 0) {
      setTimeout(function () {
        $("#message").removeClass("show");
      }, duration);
    }
  }

  // Funzione per caricare i dati dell'utente connesso
  function loadUserData() {
    $.ajax({
      url: "/api/customer/data",
      type: "GET",
      dataType: "xml",
      success: function (xml) {
        const $response = $(xml).find("userResponse");
        const success = $response.attr("success") === "true";

        console.log("Risposta XML ricevuta - success:", success);

        if (!success) {
          const message = $response.find("message").text();
          console.error("Errore caricamento dati:", message);
          
          showMessage(
            "Errore: " + (message || "Impossibile caricare i dati. Effettua nuovamente il login."),
            "error"
          );
          
          // Reindirizza al login dopo 2 secondi
          // setTimeout(function () {
          //   window.location.href = "/customer/login.html";
          // }, 2000);
          return;
        }

        const $user = $response.find("user");
        const id = $user.attr("id");
        const nome = $user.find("name").text();
        const cognome = $user.find("surname").text();
        const credito = $user.find("credito").text();
        const distributoreConnesso = $user.find("connectedDistributor").text();

        userData = {
          id: id,
          nome: nome,
          cognome: cognome,
          credito: parseFloat(credito),
        };
        
        // Aggiorna la variabile globale connectedDistributor
        if (distributoreConnesso && distributoreConnesso !== "---") {
          connectedDistributor = distributoreConnesso;
        } else {
          connectedDistributor = null;
        }

        console.log("Dati utente caricati:", userData);
        console.log("Distributore connesso:", connectedDistributor);

        updateUI(userData);
        
        // Aggiorna lo stato della connessione
        if (connectedDistributor) {
          updateConnectionStatus(true, connectedDistributor);
        } else {
          updateConnectionStatus(false);
        }
      },
      error: function (xhr, status, error) {
        console.error("Errore AJAX durante il caricamento dei dati:", error);
        showMessage(
          "Errore di connessione. Impossibile caricare i dati dell'utente.",
          "error"
        );
        
        // Reindirizza al login dopo 2 secondi
        setTimeout(function () {
          window.location.href = "/customer/login.html";
        }, 2000);
      },
    });
  }

  // Carica i dati dell'utente all'avvio della dashboard
  loadUserData();

  function updateUI(userData) {
    if(userData) {
      $("#customerId").text(`#${userData.id}`)
      $("#username").text(`${userData.nome} ${userData.cognome}`)
      $("#credit").text(`€${userData.credito.toFixed(2)}`)
    }
  }

  // Gestione connessione al distributore
  $("#distributor-form").on("submit", function(e) {
    e.preventDefault();
    const distributorId = $("#distributorId").val().trim();
    
    if (distributorId) {
      // Disabilita il pulsante durante la connessione
      const $submitBtn = $("#distributor-form button[type='submit']");
      const originalText = $submitBtn.text();
      $submitBtn.prop("disabled", true).text("Connessione...");

      // Chiamata API per connettersi al distributore
      $.ajax({
        url: `/api/customer/connect/${distributorId}`,
        type: "POST",
        success: function(response) {
          if (response.success) {
            connectedDistributor = distributorId;
            showMessage(`Connesso al distributore <strong>${distributorId}</strong>`, "success", 4000);
            updateConnectionStatus(true, distributorId);
            
            // Ricarica i dati dell'utente per aggiornare connectedDistributor
            loadUserData();
          } else {
            showMessage(response.message || "Errore durante la connessione", "error", 5000);
          }
          $submitBtn.prop("disabled", false).text(originalText);
        },
        error: function(xhr, status, error) {
          console.error("Errore durante la connessione:", error);
          
          let errorMessage = "Errore durante la connessione al distributore";
          if (xhr.responseJSON && xhr.responseJSON.message) {
            errorMessage = xhr.responseJSON.message;
          }
          
          showMessage(errorMessage, "error", 5000);
          $submitBtn.prop("disabled", false).text(originalText);
        }
      });
    }
  });

  // Gestione disconnessione dal distributore
  $("#disconnectBtn").on("click", function() {
    if (connectedDistributor) {
      const distributorId = connectedDistributor;
      
      // Disabilita il pulsante durante la disconnessione
      const $disconnectBtn = $(this);
      const originalText = $disconnectBtn.text();
      $disconnectBtn.prop("disabled", true).text("Disconnessione...");
      
      // Chiamata API per disconnettersi dal distributore
      $.ajax({
        url: "/api/customer/disconnect",
        type: "POST",
        success: function(response) {
          if (response.success) {
            showMessage(`Disconnesso dal distributore <strong>${distributorId}</strong>`, "info", 4000);
            connectedDistributor = null;
            updateConnectionStatus(false);
            
            // Ricarica i dati dell'utente per aggiornare connectedDistributor
            loadUserData();
          } else {
            showMessage(response.message || "Errore durante la disconnessione", "error", 5000);
          }
          $disconnectBtn.prop("disabled", false).text(originalText);
        },
        error: function(xhr, status, error) {
          console.error("Errore durante la disconnessione:", error);
          
          let errorMessage = "Errore durante la disconnessione dal distributore";
          if (xhr.responseJSON && xhr.responseJSON.message) {
            errorMessage = xhr.responseJSON.message;
          }
          
          showMessage(errorMessage, "error", 5000);
          $disconnectBtn.prop("disabled", false).text(originalText);
        }
      });
    }
  });

  function updateConnectionStatus(isConnected, distributorId = null) {
    if (isConnected) {
      $("#statusIndicator").addClass("connected");
      $("#statusTitle").text("Connesso");
      $("#statusSubtitle").text(`Distributore: ${distributorId}`);
      $("#connectionForm").addClass("hidden");
      $("#disconnectSection").removeClass("hidden");
      $("#distributorId").val(""); // toglie ciò che era stato inserito nel form
    } else {
      $("#statusIndicator").removeClass("connected");
      $("#statusTitle").text("Non connesso");
      $("#statusSubtitle").text("Inserisci l'ID di un distributore per connetterti");
      $("#connectionForm").removeClass("hidden");
      $("#disconnectSection").addClass("hidden");
    }
  }

  $(".recharge-option").on("click", function() {
    $(".recharge-option").removeClass("selected");
    
    $(this).addClass("selected");
    
    selectedAmount = parseFloat($(this).data("amount"));
    
    $("#customAmount").val("");
    
    updateRechargeButton(selectedAmount);
  });

  $("#customAmount").on("input", function() {
    const customValue = parseFloat($(this).val());
    
    if (customValue && customValue > 0) {
      $(".recharge-option").removeClass("selected");
      
      selectedAmount = customValue;
      
      updateRechargeButton(selectedAmount);
    } else {
      selectedAmount = null;
      updateRechargeButton(null);
    }
  });

  function updateRechargeButton(amount) {
    if (amount && amount > 0) {
      $("#rechargeBtn").prop("disabled", false);
      $("#rechargeBtn").text(`Ricarica €${amount.toFixed(2)}`);
    } else {
      $("#rechargeBtn").prop("disabled", true);
      $("#rechargeBtn").text("Seleziona un importo");
    }
  }

  $("#rechargeBtn").on("click", function() {
    if (selectedAmount && selectedAmount > 0 && userData) {
      // Disabilita il pulsante durante la ricarica
      const $rechargeBtn = $(this);
      const originalText = $rechargeBtn.text();
      $rechargeBtn.prop("disabled", true).text("Ricarica in corso...");
      
      // Chiamata API per ricaricare il credito
      $.ajax({
        url: "/api/customer/recharge",
        type: "POST",
        data: {
          amount: selectedAmount
        },
        success: function(response) {
          if (response.success) {
            // Aggiorna il credito locale
            userData.credito = response.newCredit;
            
            showMessage(
              `Ricarica di <strong>€${response.amount.toFixed(2)}</strong> eseguita correttamente!`,
              "success",
              4000
            );
            
            $("#credit").text(`€${userData.credito.toFixed(2)}`);
            
            $(".recharge-option").removeClass("selected");
            $("#customAmount").val("");
            selectedAmount = null;
            updateRechargeButton(null);
          } else {
            showMessage(response.message || "Errore durante la ricarica", "error", 5000);
            $rechargeBtn.prop("disabled", false).text(originalText);
          }
        },
        error: function(xhr, status, error) {
          console.error("Errore durante la ricarica:", error);
          
          let errorMessage = "Errore durante la ricarica del credito";
          if (xhr.responseJSON && xhr.responseJSON.message) {
            errorMessage = xhr.responseJSON.message;
          }
          
          showMessage(errorMessage, "error", 5000);
          $rechargeBtn.prop("disabled", false).text(originalText);
        }
      });
    }
  });

  $("#logoutBtn").on("click", function() {
    // Disabilita il pulsante durante il logout
    $(this).prop("disabled", true).text("Disconnessione...");
    
    // Chiamata API di logout - DA SPRING SECURIRTY
    $.ajax({
      url: "/api/customer/logout",
      type: "POST",
      success: function(response) {
        console.log("Logout effettuato:", response);
        // Reindirizza al login
        window.location.href = "/customer/login.html";
      },
      error: function(xhr, status, error) {
        console.error("Errore durante il logout:", error);
        // Anche in caso di errore, reindirizza al login
        window.location.href = "/customer/login.html";
      }
    });
  });

});
