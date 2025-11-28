$(function () {
  $("#statusSection").hide();

  // Event handler per il pulsante di ricerca
  $("#searchForm").on("submit", function (e) {
    e.preventDefault();
    const machineId = $("#searchInput").val().trim().toUpperCase();

    if (!machineId) {
      showMessage("Inserisci un ID distributore valido", "error");
      return;
    }

    loadMachineData(machineId);
  });

  // Event handler per il tasto Enter nell'input
  // $("#searchInput").on("keypress", function(e) {
  //     if (e.which === 13) {
  //         $("#searchBtn").click();
  //     }
  // });

  // Funzione per caricare i dati della macchina dal file XML
  function loadMachineData(machineId) {
    $.ajax({
      url: "/xml/machinesStatus.xml",
      type: "GET",
      dataType: "xml",
      success: function (xml) {
        const $response = $(xml).find("machinesResponse");
        const success = $response.attr("success");

        if (success === "false") {
          const message = $response.find("message").text();
          showMessage(
            message || "Errore nel caricamento delle macchine",
            "error"
          );
          $("#statusSection").hide();
          return;
        }

        // Cerca la macchina con l'ID specificato
        const $machine = $response.find(`machine[id="${machineId}"]`);

        if ($machine.length === 0) {
          showMessage(
            `Distributore con ID "${machineId}" non trovato nel sistema`,
            "error"
          );
          $("#statusSection").hide();
          return;
        }

        // Macchina trovata, mostra i dati
        displayMachineData($machine, machineId);
        $("#statusSection").show();
        showMessage(
          `Dati del distributore ${machineId} caricati con successo`,
          "success"
        );

        // Scroll alla sezione stato
        $("html, body").animate(
          {
            scrollTop: $("#statusSection").offset().top - 20,
          },
          500
        );
      },
      error: function (xhr, status, error) {
        showMessage("Errore nel caricamento del file XML: " + error, "error");
        $("#statusSection").hide();
      },
    });
  }

  // Funzione per visualizzare i dati della macchina
  function displayMachineData($machine, machineId) {
    // Aggiorna ID distributore
    $("#currentDistributorId").text("#" + machineId);

    // Aggiorna informazioni generali
    const location = $machine.find("location").text();
    const status = $machine.find("status").text();
    const lastConnection = $machine.find("lastConnection").text();
    const dispensedToday = $machine.find("dispensedToday").text();

    $("#location").text(location);
    $("#dispensedToday").text(dispensedToday);

    // Formatta la data di ultima connessione
    $("#lastConnection").text(formatDateTime(lastConnection));

    // Aggiorna stato con classe appropriata
    const $statusElement = $("#machineStatus");
    $statusElement.removeClass("status-active status-inactive status-error");

    if (status === "Attivo") {
      $statusElement.addClass("status-active");
    } else if (status === "Inattivo") {
      $statusElement.addClass("status-inactive");
    } else {
      $statusElement.addClass("status-error");
    }

    $statusElement.text(status);

    // Carica le forniture
    displaySupplies($machine);

    // Carica i guasti
    displayFaults($machine);
  }

  // Funzione per visualizzare le forniture
  function displaySupplies($machine) {
    const $suppliesContainer = $("#suppliesContainer");
    $suppliesContainer.empty();

    $machine.find("supply").each(function () {
      const name = $(this).find("name").text();
      const icon = $(this).find("icon").text();
      const level = parseInt($(this).find("level").text());

      // Determina la classe CSS in base al livello
      let levelClass = "high";
      if (level < 15) {
        levelClass = "low";
      } else if (level < 50) {
        levelClass = "medium";
      }

      const supplyHtml = `
                <div class="supply-item">
                    <div class="supply-header">
                        <div class="supply-name">
                            <span>${icon}</span>
                            <span>${name}</span>
                        </div>
                        <div class="supply-percentage ${levelClass}">${level}%</div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill ${levelClass}" style="width: ${level}%"></div>
                    </div>
                </div>
            `;

      $suppliesContainer.append(supplyHtml);
    });
  }

  // Funzione per visualizzare i guasti
  function displayFaults($machine) {
    const $faultsContainer = $("#faultsContainer");
    $faultsContainer.empty();

    const $faults = $machine.find("fault");

    if ($faults.length === 0) {
      $faultsContainer.html(`
                <div class="no-faults">
                    <span style="font-size: 2rem;">✅</span>
                    <p>Nessun guasto rilevato</p>
                </div>
            `);
      return;
    }

    $faults.each(function () {
      const type = $(this).find("type").text();
      const description = $(this).find("description").text();
      const timestamp = $(this).find("timestamp").text();

      const faultHtml = `
                <div class="fault-item">
                    <div class="fault-icon">⚠️</div>
                    <div class="fault-content">
                        <div class="fault-type">${type}</div>
                        <div class="fault-description">${description}</div>
                        <div class="fault-timestamp">
                            Rilevato: ${formatDateTime(timestamp)}
                        </div>
                    </div>
                </div>
            `;

      $faultsContainer.append(faultHtml);
    });
  }

  // Funzione per formattare la data/ora
  function formatDateTime(isoString) {
    if (!isoString) return "-";

    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  // Funzione per mostrare messaggi
  function showMessage(text, type) {
    const $message = $("#message");
    $message.removeClass("success error info");
    $message.addClass(type);
    $message.text(text);
    $message.fadeIn();

    setTimeout(function () {
      $message.fadeOut();
    }, 5000);
  }

  // Event handler per il pulsante di logout
  $("#logoutBtn").on("click", function () {
    window.location.href = "../../maintenance/login.html";
  });
});
