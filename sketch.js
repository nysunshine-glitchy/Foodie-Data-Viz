let table,
  sprites = [];

//increase size on hover
const baseScale = 0.2,
  hoverGrow = 1.2,
  speed = 0.12;
//background gif
let bg;
//load font
let myfont;
function preload() {
  //load table/data
  table = loadTable("assets/sampledata.csv", "csv", "header");
  //load background
  bg = loadImage("assets/kitchen.gif");
  myfont = loadFont("assets/SuperFrog-Yqy1q.ttf");
}

function setup() {
  createCanvas(800, 600);
  imageMode(CENTER);
  textAlign(CENTER, CENTER);
  textFont(myfont);
  textSize(12);

  //have sketch read table, including images and x & y position attached
  for (let r = 0; r < table.getRowCount(); r++) {
    const file = (table.getString(r, "file") || "").trim();
    const food = (table.getString(r, "food") || "").trim();
    const serving = (table.getString(r, "serving") || "").trim();
    const calories = (table.getString(r, "calories") || "").trim();
    const sugar = (table.getString(r, "sugar") || "").trim();
    const carbs = (table.getString(r, "carbs") || "").trim();
    const sodium = (table.getString(r, "sodium") || "").trim();
    const fiber = (table.getString(r, "fiber") || "").trim();
    const protein = (table.getString(r, "protein") || "").trim();

    const xCSV = Number((table.getString(r, "x") || "").trim());
    const yCSV = Number((table.getString(r, "y") || "").trim());

    //if (!file) { console.warn(`Row ${r}: empty file path, skipping.`); continue; }

    const s = {
      file,
      food,
      serving,
      calories,
      sugar,
      carbs,
      sodium,
      fiber,
      protein,
      img: null,
      ready: false,
      error: "",
      x: isNaN(xCSV) ? random(90, width - 90) : xCSV, //grabs pos
      y: isNaN(yCSV) ? random(90, height - 90) : yCSV, //grabs pos
      scaleNow: baseScale,
      showLabel: false, // <-- no fading; boolean flag
    };

    s.img = loadImage(
      file,
      () => {
        s.ready = true;
        console.log("Loaded OK:", file);
      },
      (e) => {
        s.error = e && e.message ? e.message : "load failed"; // no optional chaining
        console.error("Failed:", file, e);
      } //will not load food images from file without this
    );

    sprites.push(s);
  }

  //console.table(sprites.map(s => ({ file: s.file, ready: s.ready, x: s.x, y: s.y })));
}

function draw() {
  background(236);
  //load background gif to fill canvas
  image(bg, width / 2, height / 2, width, height);

  push();
  textAlign(CENTER);
  strokeWeight(7);
  stroke(255);
  textSize(40);
  fill(106, 90, 165); // darkish purplle color
  textAlign(CENTER);

  text("hi! Ever wonder whats in a food?", 400, 50);
  textSize(30);
  text("click each food below to find out", 400, 110);

  pop();

  // Log the mouseX and mouseY values to the console
  console.log(`Mouse X: ${mouseX}, Mouse Y: ${mouseY}`);

  for (const s of sprites) {
    // safe dims even if image not ready yet
    const w = (s.ready ? s.img.width : 180) * s.scaleNow;
    const h = (s.ready ? s.img.height : 120) * s.scaleNow;

    // hover grow
    const hovering =
      Math.abs(mouseX - s.x) <= w / 2 && Math.abs(mouseY - s.y) <= h / 2;
    s.scaleNow = lerp(
      s.scaleNow,
      hovering ? baseScale * hoverGrow : baseScale,
      speed
    );

    // draw sprite (second push for growth on hover) / scaling
    push();
    translate(s.x, s.y);
    scale(s.scaleNow);
    if (s.ready) {
      image(s.img, 0, 0);
    } else {
      noStroke();
      fill(s.error ? 240 : 200, 80, 80);
      rectMode(CENTER);
      rect(0, 0, 260, 160, 12);
      fill(255);
      textSize(12);
      text(s.error ? "Failed to load" : "Loading...", 0, -22);
      text(s.file, 0, 0);
      text(s.food || "(no food)", 0, 22);
    }
    pop();

    // draw label while mouse is held down on this image
    if (s.showLabel) drawLabel(s, w, h);
  }
}

// Turn on label ONLY for the topmost clicked sprite
function mousePressed() {
  //food facts popup on click
  for (let i = sprites.length - 1; i >= 0; i--) {
    const s = sprites[i];
    const w = (s.ready ? s.img.width : 180) * s.scaleNow;
    const h = (s.ready ? s.img.height : 120) * s.scaleNow;
    const inside =
      Math.abs(mouseX - s.x) <= w / 2 && Math.abs(mouseY - s.y) <= h / 2;
    if (inside) {
      s.showLabel = true;
      break;
    }
  }
}

// Hide all labels when the click ends
function mouseReleased() {
  for (const s of sprites) s.showLabel = false;
}

//what does each word bubble display?
function drawLabel(s, w, h) {
  const line1 = s.food || "(no food)";
  const line2 = s.serving ? `Serving: ${s.serving}` : "";
  const line3 = s.calories ? `Calories: ${s.calories}` : "";
  const line4 = s.sugar ? `Sugar: ${s.sugar}` : "";
  const line5 = s.carbs ? `Carbs: ${s.carbs}` : "";
  const line6 = s.sodium ? `Sodium: ${s.sodium}` : "";
  const line7 = s.fiber ? `Fiber: ${s.fiber}` : "";
  const line8 = s.protein ? `Protein: ${s.protein}` : "";

  textSize(15); // word bubble font size
  const tw = Math.max(textWidth(line1), textWidth(line3));
  const padX = 20,
    padY = 16,
    lineH = 25; //spacing between lines of words
  const lines = line8 ? 8 : line7 ? 7 : 1;
  const boxW = tw + padX * 3;
  const boxH = lines * lineH + padY * 2;

  const cx = s.x;
  const cy = s.y - h / 2 - 150; // - shift rectangle height

  //word bubble nbase
  push();
  strokeWeight(4);
  stroke(106, 90, 205);
  fill(255);
  rectMode(CENTER);
  rect(cx, cy, boxW, boxH, 16); //16 adds rounded edge, it's cute
  pop();


  //display lines of text/data in word bubbles
  push();
  fill(106, 90, 205, 220); // darkish purple color
  textAlign(CENTER, CENTER);
  //display data text in word bubbles
  text(line1, cx, cy - (lineH * (lines - 1)) / 2);
  if (line2) text(line2, cx, cy - (lineH * (lines - 3)) / 2); //i saw a pattern here and went with it
  if (line3) text(line3, cx, cy - (lineH * (lines - 5)) / 2);
  if (line4) text(line4, cx, cy - (lineH * (lines - 7)) / 2);
  if (line5) text(line5, cx, cy - (lineH * (lines - 9)) / 2);
  if (line6) text(line6, cx, cy - (lineH * (lines - 11)) / 2);
  if (line7) text(line7, cx, cy - (lineH * (lines - 13)) / 2);
  if (line8) text(line8, cx, cy - (lineH * (lines - 15)) / 2);
  pop();
}
