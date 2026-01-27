// ! Dopo l'implementazione di security - NON SERVE PIÙ
$(function () {
  $("#loginForm").on("submit", function (e) {
    e.preventDefault(); // Previene il submit standard del form

    // Ottieni i valori del form
    const email = $("#email").val().trim();
    const password = $("#password").val();

    // Disabilita il pulsante durante il caricamento
    const $submitBtn = $(".btn-login");
    const originalText = $submitBtn.text();
    $submitBtn.prop("disabled", true).text("Accesso in corso...");

    // Nascondi eventuali alert precedenti
    $("#alertMessage").hide();

    // Chiamata API di login
    $.ajax({
      url: "/api/customer/login",
      type: "POST",
      data: {
        email: email,
        password: password,
      },
      success: function (response) {
        if (response.success) {
          // Login riuscito - mostra messaggio di successo
          showAlert("Login effettuato! Reindirizzamento...", "success");

          // Reindirizza alla dashboard dopo 1 secondo
          setTimeout(function () {
            window.location.href = "/customer/dashboard.html";
          }, 1000);
        } else {
          // Login fallito
          showAlert(
            response.message || "Credenziali non valide. Riprova.",
            "error"
          );
          $submitBtn.prop("disabled", false).text(originalText);
        }
      },
      error: function (xhr, status, error) {
        console.error("Errore durante il login:", error);

        let errorMessage = "Errore durante il login. Riprova.";

        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMessage = xhr.responseJSON.message;
        } else if (xhr.status === 401) {
          errorMessage = "Email o password non corretti.";
        } else if (xhr.status === 0) {
          errorMessage = "Impossibile connettersi al server.";
        }

        showAlert(errorMessage, "error");
        $submitBtn.prop("disabled", false).text(originalText);
      },
    });

    // window.location.href = '/customer/dashboard.html';
  });

  /**
   * Mostra un messaggio di alert
   * @param {string} message - Il messaggio da mostrare
   * @param {string} type - Tipo di alert: 'error' o 'success'
   */
  function showAlert(message, type) {
    const $alert = $("#alertMessage");
    $alert
      .removeClass("error success")
      .addClass(type)
      .text(message)
      .fadeIn(300);

    // Se è un messaggio di successo, nascondilo dopo 3 secondi
    if (type === "success") {
      setTimeout(function () {
        $alert.fadeOut(300);
      }, 3000);
    }
  }
});
