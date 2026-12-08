class Player {
    constructor(name) {
        this.name = name;
        this.inventory = [];
    }

    addItem(item) {
        this.inventory.push(item);
    }
}

class Colony {
    constructor() {
        this.powerLevel = 25;
        this.population = 500;
    }

    increasePower(amount) {
        this.powerLevel += amount;
    }
}

class Resource {
    constructor(name, value) {
        this.name = name;
        this.value = value;
    }
}

const paragraph1 = document.getElementById("paragraph1");
const paragraph2 = document.getElementById("paragraph2");
const paragraph3 = document.getElementById("paragraph3");

const choice1 = document.getElementById("choice1");
const choice2 = document.getElementById("choice2");
const choice3 = document.getElementById("choice3");

const storyImage = document.getElementById("story-image");
const nextButton = document.getElementById("nextButton");

const powerDisplay = document.createElement("h3");
powerDisplay.innerHTML =
    'Colony Power: <span id="powerLevel">25</span>%';
document.body.appendChild(powerDisplay);

const timerDisplay = document.createElement("h3");
timerDisplay.innerHTML =
    'Emergency Timer: <span id="timer">120</span>';
document.body.appendChild(timerDisplay);

const inventoryTitle = document.createElement("h3");
inventoryTitle.textContent = "Inventory";
document.body.appendChild(inventoryTitle);

const inventoryList = document.createElement("ul");
inventoryList.id = "inventory";
document.body.appendChild(inventoryList);

const journalTitle = document.createElement("h3");
journalTitle.textContent = "Mission Log";
document.body.appendChild(journalTitle);

const journal = document.createElement("div");
journal.id = "journal";
document.body.appendChild(journal);

const tooltip = document.createElement("div");
tooltip.id = "tooltip";
tooltip.textContent =
    "Hint: The reactor code is a 4-digit number.";
tooltip.style.display = "none";
tooltip.style.backgroundColor = "black";
tooltip.style.color = "white";
tooltip.style.padding = "10px";
tooltip.style.margin = "10px";
tooltip.style.borderRadius = "5px";
document.body.appendChild(tooltip);

const codeInput = document.createElement("input");
codeInput.id = "codeInput";
codeInput.placeholder = "Enter Reactor Code";
codeInput.style.display = "none";
document.body.appendChild(codeInput);

const submitCode = document.createElement("button");
submitCode.textContent = "Submit Code";
submitCode.style.display = "none";
document.body.appendChild(submitCode);

const player = new Player("Commander");
const colony = new Colony();

let colonyStatus = "";
let reactorCode = "2049";
let timeRemaining = 120;
let timer;

function changeImage(filename) {
    storyImage.src = filename;
}

function hideChoices() {
    choice1.style.display = "none";
    choice2.style.display = "none";
    choice3.style.display = "none";
}

function showChoices() {
    choice1.style.display = "inline-block";
    choice2.style.display = "inline-block";
    choice3.style.display = "inline-block";
}

function setStory(text1, text2, text3) {
    paragraph1.textContent = text1;
    paragraph2.textContent = text2;
    paragraph3.textContent = text3;
}

function updatePower(amount) {
    colony.increasePower(amount);
    document.getElementById("powerLevel").textContent =
        colony.powerLevel;
}

function addInventory(item) {
    player.addItem(item);

    const li = document.createElement("li");
    li.textContent = item;
    inventoryList.appendChild(li);
}

function addJournal(message) {
    const entry = document.createElement("p");
    entry.textContent = message;
    journal.appendChild(entry);
}

function playSound(fileName) {
    try {
        new Audio(fileName).play();
    } catch (error) {
        console.log("Sound unavailable.");
    }
}

function saveGame() {

    const gameData = {
        power: colony.powerLevel,
        inventory: player.inventory
    };

    localStorage.setItem(
        "marsSave",
        JSON.stringify(gameData)
    );
}

function loadGame() {

    try {

        const saveData =
            JSON.parse(localStorage.getItem("marsSave"));

        if (saveData) {

            colony.powerLevel = saveData.power;

            document.getElementById("powerLevel")
            .textContent = saveData.power;
        }

    } catch (error) {

        console.log("Save file corrupted.");

    }
}

document.cookie =
"player=MarsCommander; expires=Fri, 31 Dec 2028 23:59:59 UTC; path=/";

function startTimer() {

    timer = setInterval(function () {

        timeRemaining--;

        document.getElementById("timer")
            .textContent = timeRemaining;

        if (timeRemaining <= 0) {

            clearInterval(timer);

            reactorFail();

        }

    }, 1000);
}

startStory();
startTimer();

function startStory() {

    changeImage("images/mars-map.jpg");

    playSound("alarm.mp3");

    addJournal("Emergency alert triggered.");

    setStory(
        "You wake up inside the Mars Colony.",
        "An alarm blares through the settlement.",
        "The colony is losing power and resources."
    );

    showChoices();

    choice1.textContent = "Repair Reactor";
    choice2.textContent = "Check Life Support";
    choice3.textContent = "Investigate Distress Signal";

    choice1.onclick = reactorRoom;
    choice2.onclick = lifeSupport;
    choice3.onclick = distressSignal;
}

function reactorRoom() {

    changeImage("images/reactor.jpg");

    addInventory("Reactor Access Card");

    addJournal("Entered Reactor Room.");

    setStory(
        "You arrive at the reactor room.",
        "The reactor is unstable.",
        "Enter the 4-digit access code."
    );

    codeInput.style.display = "inline";
    submitCode.style.display = "inline";

    submitCode.onclick = validateCode;
}

function validateCode() {

    const regex = /^[0-9]{4}$/;

    if (!regex.test(codeInput.value)) {

        alert("Code must be exactly 4 digits.");

        return;
    }

    if (codeInput.value === reactorCode) {

        reactorSuccess();

    } else {

        reactorFail();

    }
}

function reactorSuccess() {

    codeInput.style.display = "none";
    submitCode.style.display = "none";

    colonyStatus = "power";

    updatePower(40);

    addInventory("Power Core");

    changeImage("images/power.jpg");

    setStory(
        "You restore partial power.",
        "The colony systems begin recovering.",
        "Access to the colony mainframe granted."
    );

    finalDecision();
}

function reactorFail() {

    clearInterval(timer);

    changeImage("images/meltdown.jpg");

    hideChoices();

    setStory(
        "The reactor overloads.",
        "A catastrophic failure occurs.",
        "ENDING: Reactor Meltdown."
    );
}

function lifeSupport() {

    colonyStatus = "oxygen";

    changeImage("images/lifesupport.jpg");

    setStory(
        "Life support systems are failing.",
        "Oxygen reserves are critically low.",
        "Who should receive the oxygen?"
    );

    choice1.textContent = "Protect Civilians";
    choice2.textContent = "Protect Scientists";
    choice3.style.display = "none";

    choice1.onclick = civilians;
    choice2.onclick = scientists;
}

function civilians() {

    updatePower(10);

    addJournal("Civilians protected.");

    changeImage("images/civilians.jpg");

    setStory(
        "You prioritize civilians.",
        "Most colonists survive.",
        "Mainframe access unlocked."
    );

    finalDecision();
}

function scientists() {

    updatePower(10);

    addInventory("Research Files");

    addJournal("Scientists protected.");

    changeImage("images/scientists.jpg");

    setStory(
        "Scientists survive.",
        "Research is preserved.",
        "Mainframe access unlocked."
    );

    finalDecision();
}

function distressSignal() {

    colonyStatus = "alien";

    changeImage("images/tower.jpg");

    setStory(
        "A distress signal arrives.",
        "Its origin is unknown.",
        "Will you answer?"
    );

    choice1.textContent = "Answer Signal";
    choice2.textContent = "Ignore Signal";
    choice3.style.display = "none";

    choice1.onclick = alienTechnology;
    choice2.onclick = ignoreSignal;
}

function alienTechnology() {

    updatePower(20);

    addInventory("Alien Device");

    changeImage("images/alien.jpg");

    setStory(
        "You discover alien technology.",
        "It may save the colony.",
        "Mainframe access unlocked."
    );

    finalDecision();
}

function ignoreSignal() {

    changeImage("images/return.jpg");

    setStory(
        "You ignore the signal.",
        "You return safely.",
        "Mainframe access unlocked."
    );

    finalDecision();
}

function finalDecision() {

    showChoices();

    setTimeout(function () {
        addJournal("Mainframe fully unlocked.");
    }, 3000);

    choice1.textContent = "Use Alien Technology";
    choice2.textContent = "Evacuate Colony";
    choice3.textContent = "Repair Systems Manually";

    choice1.onclick = alienEnding;
    choice2.onclick = evacuationEnding;
    choice3.onclick = manualEnding;

    nextButton.style.display = "inline-block";
    nextButton.onclick = dictatorEnding;
}

function alienEnding() {

    hideChoices();

    changeImage("images/future.jpg");

    setStory(
        "Alien technology is integrated.",
        "The colony thrives.",
        "ENDING: Alien-Powered Future."
    );
}

function evacuationEnding() {

    hideChoices();

    changeImage("images/evacuation.jpg");

    setStory(
        "The colonists evacuate.",
        "Mars is abandoned.",
        "ENDING: Mars Evacuation."
    );
}

function manualEnding() {

    hideChoices();

    changeImage("images/repair.jpg");

    setStory(
        "The colony rebuilds manually.",
        "Infrastructure recovers.",
        "ENDING: Colony Saved."
    );
}

function dictatorEnding() {

    hideChoices();

    changeImage("images/dictator.jpg");

    setStory(
        "You take control of the colony.",
        "All decisions flow through you.",
        "ENDING: Dictator of Mars."
    );
}

storyImage.addEventListener("mouseover", function () {

    tooltip.style.display = "block";

});

storyImage.addEventListener("mouseout", function () {

    tooltip.style.display = "none";

});

document.addEventListener("keydown", function (event) {

    if (event.key === "s") {

        saveGame();

        alert("Game Saved");

    }

    if (event.key === "l") {

        loadGame();

        alert("Game Loaded");

    }

    if (event.key === "r") {

        reactorRoom();

    }
});
