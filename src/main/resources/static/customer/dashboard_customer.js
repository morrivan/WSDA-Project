$(function () {
  // richiesta per il file xml
  $.ajax({
    url: "/xml/connected_user.xml",
    type: "GET",
    dataType: "xml",
    success: function (xml) {
      const $response = $(xml).find("response");
      const success = $response.attr("success") === "true";

      if (!success) {
        const message = $response.find("message").text();
        console.log(message || "Errore: Nessun utente trovato");
      }

      const $user = $response.find("user");
      const id = $user.attr("id")
      const nome = $user.find("name").text();
      const cognome = $user.find("surname").text();
      const credito = $user.find("credito").text();

      const userData = {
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
      $("#credito").text(`€${userData.credito.toFixed(2)}`)
    }
  }

});
