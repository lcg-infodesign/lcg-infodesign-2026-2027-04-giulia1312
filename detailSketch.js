let backgroundColor = '#0A1432';
let textColor = '#FFFFFF';
let colLunghezza = '#5AC8FF';
let colPortata = '#FFE196';
let colAffluenti = '#B7A0FF';

// Variabili per min e max temperatura
let minTemp = -10; 
let maxTemp = 30;


let data;

let selectedRiverId;

async function setup() {
    data = await loadTable("assets/riversworld.csv", ",", "header");

    // min e max reali delle temperature dal dataset per la funzione coloreTemp
    for (let numRiga = 0; numRiga < data.getRowCount(); numRiga++) {
        let temp = data.getNum(numRiga, "avg_temp");
        if (temp > maxTemp) maxTemp = temp;
        if (temp < minTemp) minTemp = temp;
    }
    let params = getURLParams();
    selectedRiverId = params.river;

    createCanvas(windowWidth, windowHeight);
    textFont("Century Gothic, Helvetica, Arial, sans-serif");
}

// Funzione colore temperatura
function coloreTemp(temp) {
    let azzurro = color(90, 200, 255);
    let giallo = color(255, 225, 150);
    let rosso = color(255, 80, 40);

    let t = map(temp, minTemp, maxTemp, 0, 1);
    if (t < 0.5) {
        return lerpColor(azzurro, giallo, t * 2);
    }
    return lerpColor(giallo, rosso, (t - 0.5) * 2);
}

function draw() {
    background(backgroundColor);

    // Link per tornare alla pagina d'insieme 
    noStroke();
    fill(textColor);
    textSize(14);
    textAlign(LEFT, TOP);
    text("← Torna all'insieme", 20, 20);

    let riverRow = data.findRow(selectedRiverId, "id");

    if (riverRow) {
        let nome = riverRow.get("name");
        let paesi = riverRow.get("countries");
        let continente = riverRow.get("continent");
        let foce = riverRow.get("outflow");
        let area = int(riverRow.get("area"));
        let lunghezza = int(riverRow.get("length"));
        let portata = int(riverRow.get("discharge"));
        let affluenti = int(riverRow.get("tributaries"));
        let tempMedia = float(riverRow.get("avg_temp"));

       
        textAlign(CENTER, TOP);

        // Titolo
        textStyle(BOLD);
        textSize(32);
        fill(textColor);
        text(nome, width / 2, 60);

        // Sottotitoli
        textStyle(NORMAL);
        textSize(14);
        text(continente + " · sfocia in " + foce + " · bacino idrografico " + area + " km²", width / 2, 105);
        text("Paesi: " + paesi, width / 2, 130);

        // Legenda
        text("Ogni glifo rappresenta un parametro. I pallini decimali mostrano le frazioni esatte.", width / 2, 165);

        let posY = 210;

        // LUNGHEZZA (1 pallino = 500 km)
        text("Lunghezza: " + lunghezza + " km (1 pallino = 500 km)", width / 2, posY);
        posY = disegnaGlifoCentrato(lunghezza / 500, colLunghezza, posY + 25);

        posY += 15;

        // PORTATA (1 pallino = 1000 m³/s)
        text("Portata: " + portata + " m³/s (1 pallino = 1000 m³/s)", width / 2, posY);
        posY = disegnaGlifoCentrato(portata / 1000, colPortata, posY + 25);

        posY += 15;

        // AFFLUENTI (1 pallino = 10 affluenti)
        text("Affluenti: " + affluenti + " (1 pallino = 10 affluenti)", width / 2, posY);
        posY = disegnaGlifoCentrato(affluenti / 10, colAffluenti, posY + 25);

        posY += 15;

    // TEMPERATURA MEDIA (Due criteri: positivi 1 pallino = 5°C, negativi 1 pallino = -2.5°C)
        let numPalliniTemp = 0;
        if (tempMedia >= 0) {
            numPalliniTemp = tempMedia / 5;
        } else {
            
            numPalliniTemp = abs(tempMedia) / 2.5;
        }
        
        let colTempDinamico = coloreTemp(tempMedia);

        text("Temperatura media: " + tempMedia + " °C (Positiva: 1 pallino = 5°C | Negativa: 1 pallino = -2.5°C)", width / 2, posY);
        posY = disegnaGlifoCentrato(numPalliniTemp, colTempDinamico, posY + 25);

    } else {
        textAlign(CENTER, CENTER);
        textSize(20);
        fill(textColor);
        text("Fiume non trovato: apri questa pagina cliccando una barra nella pagina d'insieme.", width / 2, height / 2);
    }
}

// pallini centrati e frazioni
function disegnaGlifoCentrato(valoreTotale, colore, posY) {
    let diametro = 15;
    let padding = 5;
    
    let numPallini = max(0, valoreTotale);
    let maxCols = 35; // Numero massimo di pallini per riga prima di andare a capo
    
    let quantiInQuestaRiga = min(numPallini, maxCols);
    let larghezzaRiga = quantiInQuestaRiga * (diametro + padding) - padding;
    let startX = (width - larghezzaRiga) / 2;
    
    let posX = startX;
    let currentRowY = posY;

    let totaleDaDisegnare = ceil(numPallini);
    if (totaleDaDisegnare === 0 && numPallini > 0) totaleDaDisegnare = 1;

    for (let i = 0; i < totaleDaDisegnare; i++) {
        stroke(colore);

        if (i < floor(numPallini)) {
            // Pallino intero pieno
            fill(colore);
            circle(posX + diametro / 2, currentRowY + diametro / 2, diametro);
        } else {
            // Ultimo pallino parziale (frazione decimale esatta)
            let frazione = numPallini - floor(numPallini);
            if (frazione === 0) frazione = 1;

            // Cerchio vuoto di contorno
            noFill();
            circle(posX + diametro / 2, currentRowY + diametro / 2, diametro);

            // Riempimento parziale
            fill(colore);
            noStroke();
            arc(posX + diametro / 2, currentRowY + diametro / 2, diametro, diametro, -HALF_PI, -HALF_PI + TWO_PI * frazione, PIE);
            
            stroke(colore);
            noFill();
            circle(posX + diametro / 2, currentRowY + diametro / 2, diametro);
        }

        posX += diametro + padding;

        // Se supera il limite per riga, va a capo e ricentra
        if ((i + 1) % maxCols === 0 && i < totaleDaDisegnare - 1) {
            let rimanenti = min(maxCols, totaleDaDisegnare - (i + 1));
            larghezzaRiga = rimanenti * (diametro + padding) - padding;
            posX = (width - larghezzaRiga) / 2;
            currentRowY += diametro + padding;
        }
    }

    noStroke();
    fill(textColor);
    return currentRowY + diametro + 35;
}

function mousePressed() {
    // Click sul link "Torna all'insieme" in alto a sinistra
    if (mouseX < 150 && mouseY < 50) {
        window.location.href = "index.html";
    }
}