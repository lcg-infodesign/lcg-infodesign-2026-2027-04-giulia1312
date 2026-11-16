let myTable;

let maxLength = 0;
let minTemp = 100;
let maxTemp = -100;

let idHover = ""; 


async function setup() {
  myTable = await loadTable("assets/riversworld.csv", ",", "header");

  createCanvas(windowWidth, windowHeight);
  textFont("Century Gothic, Helvetica, Arial, sans-serif");

  for (let numRiga = 0; numRiga < myTable.getRowCount(); numRiga++) {

    // valore lunghezza
    let length = myTable.getNum(numRiga, "length");
    if (length > maxLength) {
      maxLength = length;
    }

    // valore temperatura media
    let temp = myTable.getNum(numRiga, "avg_temp");
    if (temp > maxTemp) {
      maxTemp = temp;
    }
    if (temp < minTemp) {
      minTemp = temp;
    }
  }

  console.log("lunghezza massima:", maxLength);
  console.log("temperatura min e max:", minTemp, maxTemp);
}

//colore in base alla temperatura: azzurro -> giallo -> rosso/arancione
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
  background(10, 20, 50);

  //titolo e legenda
  fill(255);
  textAlign(CENTER);
  textStyle(BOLD);
  textSize(32);
  text("I 100 fiumi più lunghi del mondo", windowWidth / 2, 100);
  textStyle(NORMAL);
  textSize(14);
  text("Ogni glifo è un fiume: passa il mouse sopra una barra per leggerne il nome, clicca per aprire il dettaglio.", windowWidth / 2, 170);
  text("Altezza della barra = lunghezza (massimo " + maxLength + " km)", windowWidth / 2, 195);
  text("Colore della barra = temperatura media:", windowWidth / 2, 220);

  //legenda colori: tre cerchi (freddo, medio, caldo)
  for (let i = 0; i < 3; i++) {
    let tempLegenda = map(i, 0, 2, minTemp, maxTemp);
    fill(coloreTemp(tempLegenda));
    ellipse(windowWidth / 2 + (i - 1) * 110, 248, 20, 20);
    fill(255);
    text(tempLegenda + " °C", windowWidth / 2 + (i - 1) * 110, 278);
  }

  let larghezza = windowWidth / myTable.getRowCount();
  let base = windowHeight - 40;
  let posx = 0;
  let testo = "";
  let isHovered = false;
  idHover = "";

  for (let numRiga = 0; numRiga < myTable.getRowCount(); numRiga++) {

    let length = myTable.getNum(numRiga, "length");
    let altezza = map(length, 0, maxLength, 0, windowHeight - 290);
    let temp = myTable.getNum(numRiga, "avg_temp");
    let nome = myTable.getString(numRiga, "name");

    // hover sulla barra
    if (mouseX > posx && mouseX < posx + larghezza && mouseY > base - altezza && mouseY < base) {
      testo = nome + ", " + length + " km, " + temp + " °C";
      idHover = myTable.getString(numRiga, "id");
      isHovered = true;
    } else {
      isHovered = false;
    }

    // Glifo barra colorata
    if (isHovered) {
      stroke(255); // Bordo bianco brillante per enfatizzare
      strokeWeight(2);
      fill(red(coloreTemp(temp)) + 40, green(coloreTemp(temp)) + 40, blue(coloreTemp(temp)) + 40);
    } else {
      noStroke();
      fill(coloreTemp(temp));
    }

    rect(posx + 1, base - altezza, larghezza - 2, altezza);

    // aumento posizione x
    posx = posx + larghezza;
  }

  // etichetta testo nome del fiume 
  if (testo != "") {
    cursor(HAND);
    textAlign(LEFT);
    
    let boxX = mouseX + 15;
    // Se il testo esce dallo schermo a destra, si posiziona a sinistra del cursore
    if (mouseX > windowWidth / 2) {
      boxX = mouseX - textWidth(testo) - 25;
    }

    fill(255);
    noStroke();
    rect(boxX, mouseY - 16, textWidth(testo) + 10, 22);
    fill(0);
    text(testo, boxX + 5, mouseY);
  } else {
    cursor(ARROW);
  }
}

function mousePressed() {
  
  if (idHover != "") {
    window.location.href = "detail.html?river=" + idHover;
  }
}