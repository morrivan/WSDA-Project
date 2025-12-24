$(function () {
  $("#statusSection").hide();

  // Verifica se il tecnico è autenticato
  checkAuthentication();

  // Carica i dati del tecnico
  loadTechnicianData();

  $("#searchForm").on("submit", function (e) {
    e.preventDefault();
    const machineId = $("#searchInput").val().trim().toUpperCase();

    if (!machineId) {
      showMessage("Inserisci un ID distributore valido", "error");
      return;
    }

    loadMachineData(machineId);
  });

  function checkAuthentication() {
    $.ajax({
      url: '/api/maintenance/check-session',
      method: 'GET',
      success: function(response) {
        if (!response.authenticated) {
          // Non autenticato - reindirizza al login
          window.location.href = '/maintenance/login.html';
        }
      },
      error: function() {
        // Errore nella verifica - reindirizza al login per sicurezza
        window.location.href = '/maintenance/login.html';
      }
    });
  }

  function loadTechnicianData() {
    $.ajax({
      url: '/api/maintenance/check-session',
      method: 'GET',
      success: function(response) {
        if (response.authenticated) {
          $('#techId').text(response.technicianId);
          $('#techName').text(response.name + ' ' + response.surname);
        }
      },
      error: function() {
        console.error('Errore nel caricamento dei dati del tecnico');
      }
    });
  }

  $("#searchForm").on("submit", function (e) {
    e.preventDefault();
    const machineId = $("#searchInput").val().trim().toUpperCase();

    if (!machineId) {
      showMessage("Inserisci un ID distributore valido", "error");
      return;
    }

    loadMachineData(machineId);
  });

  function loadMachineData(machineId) {
    $.ajax({
      url: "/api/distributor/machines-status",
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

        const $machine = $response.find(`machine[id="${machineId}"]`);

        if ($machine.length === 0) {
          showMessage(
            `Distributore con ID "${machineId}" non trovato nel sistema`,
            "error"
          );
          $("#statusSection").hide();
          return;
        }

        displayMachineData($machine, machineId);
        $("#statusSection").show();
        showMessage(
          `Dati del distributore ${machineId} caricati con successo`,
          "success"
        );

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

  function displayMachineData($machine, machineId) {
    $("#currentDistributorId").text("#" + machineId);

    const location = $machine.find("location").text();
    const status = $machine.find("status").text();
    const lastConnection = $machine.find("lastConnection").text();
    const dispensedToday = $machine.find("dispensedToday").text();

    $("#location").text(location);
    $("#dispensedToday").text(dispensedToday);

    $("#lastConnection").text(formatDateTime(lastConnection));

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

    displaySupplies($machine);

    displayFaults($machine);

    // Mostra i pulsanti di azione
    displayActionButtons(machineId, status);
  }

  function displaySupplies($machine) {
    const $suppliesContainer = $("#suppliesContainer");
    $suppliesContainer.empty();

    $machine.find("supply").each(function () {
      const name = $(this).find("name").text();
      const iconName = $(this).find("icon").text();
      const level = parseInt($(this).find("level").text());

      // Converte il nome dell'icona in emoji
      const icon = getIconEmoji(iconName);

      // in base al livello, sceglie la classe css per applicare un deteminato stile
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

  function displayActionButtons(machineId, status) {
    const $actionsContainer = $("#actionsContainer");
    $actionsContainer.empty();

    // Determina il pulsante di cambio stato in base allo stato corrente
    let statusBtnText = "";
    let statusBtnClass = "";
    
    if (status === "In Manutenzione") {
      statusBtnText = "Attiva Distributore";
      statusBtnClass = "activate-btn";
    } else {
      statusBtnText = "Metti in Manutenzione";
      statusBtnClass = "maintenance-btn";
    }

    let buttonsHtml = `
      <button class="btn-action refill-btn" data-machine-id="${machineId}">
        Ricarica Forniture
      </button>
      <button class="btn-action ${statusBtnClass}" data-machine-id="${machineId}" data-current-status="${status}">
        ${statusBtnText}
      </button>
    `;

    $actionsContainer.html(buttonsHtml);

    // Event handlers per i pulsanti
    $(".refill-btn").on("click", function() {
      const machineId = $(this).data("machine-id");
      refillSupplies(machineId);
    });

    $(".activate-btn, .maintenance-btn").on("click", function() {
      const machineId = $(this).data("machine-id");
      const currentStatus = $(this).data("current-status");
      toggleDistributorStatus(machineId, currentStatus);
    });
  }

  function refillSupplies(machineId) {
    if (!confirm(`Confermi il ripristino delle forniture per il distributore ${machineId}?`)) {
      return;
    }

    $.ajax({
      url: `/api/maintenance/distributor/${machineId}/refill`,
      method: "POST",
      success: function(response) {
        if (response.success) {
          showMessage("✅ Forniture ripristinate con successo!", "success");
          // Ricarica i dati della macchina
          setTimeout(() => loadMachineData(machineId), 1000);
        } else {
          showMessage("❌ " + (response.message || "Errore durante il ripristino"), "error");
        }
      },
      error: function(xhr) {
        let errorMessage = "Errore durante il ripristino delle forniture";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMessage = xhr.responseJSON.message;
        }
        showMessage("❌ " + errorMessage, "error");
      }
    });
  }

  function toggleDistributorStatus(machineId, currentStatus) {
    const action = currentStatus === "In Manutenzione" ? "attivare" : "mettere in manutenzione";
    const endpoint = currentStatus === "In Manutenzione" ? "activate" : "maintenance";
    
    if (!confirm(`Confermi di ${action} il distributore ${machineId}?`)) {
      return;
    }

    $.ajax({
      url: `/api/maintenance/distributor/${machineId}/${endpoint}`,
      method: "POST",
      success: function(response) {
        if (response.success) {
          const message = currentStatus === "In Manutenzione" 
            ? "✅ Distributore attivato con successo!" 
            : "🔧 Distributore messo in manutenzione con successo!";
          showMessage(message, "success");
          // Ricarica i dati della macchina
          setTimeout(() => loadMachineData(machineId), 1000);
        } else {
          showMessage("❌ " + (response.message || "Errore durante il cambio stato"), "error");
        }
      },
      error: function(xhr) {
        let errorMessage = "Errore durante il cambio stato del distributore";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMessage = xhr.responseJSON.message;
        }
        showMessage("❌ " + errorMessage, "error");
      }
    });
  }

  $("#logoutBtn").on("click", function () {
    $.ajax({
      url: '/api/maintenance/logout',
      method: 'POST',
      success: function() {
        window.location.href = "/maintenance/login.html";
      },
      error: function() {
        // Anche in caso di errore, reindirizza al login
        window.location.href = "/maintenance/login.html";
      }
    });
  });
});
