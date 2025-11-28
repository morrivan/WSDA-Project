$(function () {
  let userData = null;
  let connectedDistributor = null;
  let selectedAmount = null;

  // Funzione helper per mostrare messaggi nel div #message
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

  // richiesta per il file xml
  $.ajax({
    url: "/xml/connected_user.xml",
    type: "GET",
    dataType: "xml",
    success: function (xml) {
      // Gestione namespace per userResponse
      const $response = $(xml).find("userResponse");
      console.log($response.attr("success"))
      const success = $response.attr("success") === "true";

      if (!success) {
        const message = $response.find("message").text();
        console.log(message || "Errore: Nessun utente trovato");
        return;
      }

      const $user = $response.find("user");
      const id = $user.attr("id");
      const nome = $user.find("name").text();
      const cognome = $user.find("surname").text();
      const credito = $user.find("credito").text();

      userData = {
        id : id,
        nome : nome,
        cognome : cognome,
        credito : parseFloat(credito),
      }

      console.log(userData)

      updateUI(userData);
    },
  });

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

      connectedDistributor = distributorId;
      
      showMessage(`✅ Connesso al distributore <strong>${distributorId}</strong>`, "success", 4000);
      
      updateConnectionStatus(true, distributorId);
      
      // TODO: In futuro, qui invieremo la comunicazione al backend
      // ajax
    }
  });

  // Gestione disconnessione dal distributore
  $("#disconnectBtn").on("click", function() {
    if (connectedDistributor) {
      const distributorId = connectedDistributor;
      
      showMessage(`Disconnesso dal distributore <strong>${distributorId}</strong>`, "info", 4000);
      
      connectedDistributor = null;
      
      updateConnectionStatus(false);
      
      // TODO: In futuro, qui invieremo la comunicazione al backend
      // ajax
    }
  });

  // Funzione per aggiornare lo stato della connessione nell'UI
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

  // Gestione selezione opzioni di ricarica
  $(".recharge-option").on("click", function() {
    $(".recharge-option").removeClass("selected");
    
    $(this).addClass("selected");
    
    selectedAmount = parseFloat($(this).data("amount"));
    
    $("#customAmount").val("");
    
    updateRechargeButton(selectedAmount);
  });

  // Gestione input importo personalizzato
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

  // Funzione per aggiornare il pulsante di ricarica
  function updateRechargeButton(amount) {
    if (amount && amount > 0) {
      $("#rechargeBtn").prop("disabled", false);
      $("#rechargeBtn").text(`Ricarica €${amount.toFixed(2)}`);
    } else {
      $("#rechargeBtn").prop("disabled", true);
      $("#rechargeBtn").text("Seleziona un importo");
    }
  }

  // Gestione ricarica credito
  $("#rechargeBtn").on("click", function() {
    if (selectedAmount && selectedAmount > 0 && userData) {
      // Aggiorna il credito dell'utente
      userData.credito += selectedAmount;
      
      // Mostra messaggio di conferma ricarica
      showMessage(
        `Ricarica di <strong>€${selectedAmount.toFixed(2)}</strong> eseguita correttamente!`,
        "success",
        4000
      );
      
      // Aggiorna la visualizzazione del credito
      $("#credit").text(`€${userData.credito.toFixed(2)}`);
      
      // Resetta la selezione
      $(".recharge-option").removeClass("selected");
      $("#customAmount").val("");
      selectedAmount = null;
      updateRechargeButton(null);
      
      // TODO: In futuro, qui invieremo la comunicazione al backend
      // ajax
    }
  });

  // Gestione logout
  $("#logoutBtn").on("click", function() {
    // Reindirizza alla pagina di login
    window.location.href = "/customer/login.html";
  });

});
