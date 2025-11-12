import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../dist/public/css/main.css';

let btn_resolver = document.getElementById("btn_resolver");
let operacion = document.getElementById("operacion");
let resultado = document.getElementById("resultado");
let btn_limpiar = document.getElementById("btn_limpiar");
let historialDiv = document.getElementById("historial");
let operacionesDiv = document.getElementById("operaciones");
let selectTipo = document.querySelector("select");

const regexSubExp = /\([^()]+\)/g;
let historial = [];

btn_resolver.addEventListener("click", () => {
    let valor_operacion = operacion.value.trim();

    if (valor_operacion === "") {
        operacionesDiv.innerHTML = "<b class='text-danger'>Por favor ingresa una operación.</b>";
        return;
    }

    historial.push(valor_operacion);
    actualizarHistorial();

    valor_operacion = valor_operacion.replace(/\s+/g, "");

    let tipo = selectTipo.value;

    let temporales = [];
    let contador = 1;

    let subexp;
    while ((subexp = valor_operacion.match(regexSubExp))) {
        subexp.forEach(exp => {
            const contenido = exp.replace(/[()]/g, "");
            const temporal = `t${contador++}`;
            temporales.push({ t: temporal, exp: contenido });
            valor_operacion = valor_operacion.replace(exp, temporal);
        });
    }

    const operadoresJerarquia = [
        { reg: /([t\d\w]+)\^([t\d\w]+)/, op: "^" },
        { reg: /([t\d\w]+)\*([t\d\w]+)/, op: "*" },
        { reg: /([t\d\w]+)\/([t\d\w]+)/, op: "/" },
        { reg: /([t\d\w]+)\+([t\d\w]+)/, op: "+" },
        { reg: /([t\d\w]+)\-([t\d\w]+)/, op: "-" }
    ];

    let huboCambio = true;
    while (huboCambio) {
        huboCambio = false;
        for (let { reg, op } of operadoresJerarquia) {
            let match = valor_operacion.match(reg);
            if (match) {
                let [, op1, op2] = match;
                let temporal = `t${contador++}`;
                temporales.push({ t: temporal, op, op1, op2 });
                valor_operacion = valor_operacion.replace(match[0], temporal);
                huboCambio = true;
                break;
            }
        }
    }

    temporales.push({ t: "z", exp: valor_operacion });

    let salida = "";

    if (tipo === "triplos" || tipo === "ambas") {
        salida += "<b>Triplos:</b><br>";
        temporales.forEach(linea => {
            if (linea.op) {
                salida += `(${linea.op}, ${linea.op1 || "-"}, ${linea.op2 || "-"}, ${linea.t})<br>`;
            } else {
                salida += `(=, ${linea.exp}, -, ${linea.t})<br>`;
            }
        });
        salida += "<br>";
    }

    if (tipo === "cuadruplos" || tipo === "ambas") {
        salida += "<b>Cuádruplos:</b><br>";
        temporales.forEach(linea => {
            if (linea.op) {
                salida += `${linea.t} = ${linea.op1} ${linea.op} ${linea.op2}<br>`;
            } else {
                salida += `${linea.t} = ${linea.exp}<br>`;
            }
        });
    }

    operacionesDiv.innerHTML = salida;

    try {
        let valorNumerico = eval(operacion.value);
        resultado.value = valorNumerico;
    } catch (e) {
        resultado.value = "Error";
    }
});

btn_limpiar.addEventListener("click", () => {
    operacion.value = "";
    operacionesDiv.innerHTML = "";
    resultado.value = "";
    historial = [];
    historialDiv.innerHTML = "";
});

const actualizarHistorial = () => {
    historialDiv.innerHTML = historial.map((op, i) => `${i + 1}. ${op}`).join("<br>");
}
