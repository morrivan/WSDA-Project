let intervalId = null;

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
    $("#credit").text(`€${userData.credito.toFixed(2)}`);
    // $("#userInfo").removeClass("hidden");
    // $("#noUserInfo").addClass("hidden");
  } else {
    // Mostra messaggio "nessun utente connesso"
    // $("#userInfo").addClass("hidden");
    // $("#noUserInfo").removeClass("hidden");
    $("#username").text("---");
    $("#credit").text("---");
  }
}

function startPolling(interval = 5000) {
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

$(document).ready(function () {
  startPolling();
});

$(window).on('beforeunload', function() {
  stopPolling();
})
