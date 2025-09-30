document.getElementById("nutricionForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const edad = parseInt(document.getElementById("edad").value);
  const sexo = document.getElementById("sexo").value;
  const peso = parseFloat(document.getElementById("peso").value);
  const alturaCm = parseFloat(document.getElementById("altura").value);
  const cintura = document.getElementById("cintura").value ? parseFloat(document.getElementById("cintura").value) : null;

  if (alturaCm <= 0 || peso <= 0 || edad <= 0) {
    alert("Por favor ingresa valores válidos.");
    return;
  }

  const alturaM = alturaCm / 100;
  const imc = peso / (alturaM * alturaM);
  let clasificacion = "";
  if (imc < 18.5) clasificacion = "Bajo peso";
  else if (imc <= 24.9) clasificacion = "Normal";
  else if (imc <= 29.9) clasificacion = "Sobrepeso";
  else clasificacion = "Obesidad";

  let ica = null;
  let riesgo = "";
  if (cintura !== null && cintura > 0) {
    ica = cintura / alturaCm;
    riesgo = ica > 0.5 ? "Riesgo cardiometabólico alto" : "Riesgo cardiometabólico bajo";
  }

  const resultadoObj = {
    nombre: nombre || "Paciente",
    edad,
    sexo,
    peso,
    altura: alturaCm,
    cintura,
    imc: imc.toFixed(2),
    clasificacion,
    ica: ica ? ica.toFixed(2) : null,
    riesgo,
    fecha: new Date().toLocaleString()
  };

  let historial = JSON.parse(localStorage.getItem("historialNutricion")) || [];
  historial.push(resultadoObj);
  localStorage.setItem("historialNutricion", JSON.stringify(historial));

  let resultadoHTML = `<h3>Resultados para ${resultadoObj.nombre}</h3>
    <p><b>Edad:</b> ${resultadoObj.edad} años</p>
    <p><b>Sexo:</b> ${resultadoObj.sexo}</p>
    <p><b>IMC:</b> ${resultadoObj.imc} (${resultadoObj.clasificacion})</p>`;

  if (resultadoObj.ica !== null) {
    resultadoHTML += `<p><b>Índice Cintura/Altura:</b> ${resultadoObj.ica} (${resultadoObj.riesgo})</p>`;
  }

  document.getElementById("resultado").innerHTML = resultadoHTML;

  mostrarHistorial();
});

function mostrarHistorial() {
  const historial = JSON.parse(localStorage.getItem("historialNutricion")) || [];
  if(historial.length === 0) return;

  let historialHTML = "<h4>Historial de Evaluaciones</h4><ul>";
  historial.forEach(item => {
    historialHTML += `<li>
      <b>${item.nombre}</b> - ${item.fecha} <br>
      IMC: ${item.imc} (${item.clasificacion}) 
      ${item.ica ? ` | ICA: ${item.ica} (${item.riesgo})` : ""}
    </li><hr>`;
  });
  historialHTML += "</ul>";

  document.getElementById("resultado").innerHTML += historialHTML;
}

document.addEventListener("DOMContentLoaded", mostrarHistorial);

document.getElementById("exportarHistorial").addEventListener("click", function() {
  const historial = JSON.parse(localStorage.getItem("historialNutricion")) || [];
  if (historial.length === 0) {
    alert("No hay historial para exportar.");
    return;
  }
  const dataStr = JSON.stringify(historial, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "historial_nutricion.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});
