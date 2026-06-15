  const btnInfoToggle = document.getElementById("btnInfoToggle");
    const infoGeneralExtra = document.getElementById("infoGeneralExtra");

    btnInfoToggle.addEventListener("click", () => {
      infoGeneralExtra.classList.toggle("activo");
    });