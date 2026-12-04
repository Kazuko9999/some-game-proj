let currentUser = {
    name: "",
    /*  highCombo: 0,*/
    highScore: 0,
    diff: ""
}


//INITIALIZAZTION


let bugs = 0 //IMPORTANT


let formNameInp = document.getElementById("inputName")
let tempCombo = 0
let tempScore = 0
let difficulty = "baby"

let saveRunCont = document.querySelector(".popupSaveScore")
let mainShooterCont = document.querySelector(".main-shooter")
let settingsCont = document.querySelector(".actual-settings")
let playCont = document.querySelector(".playing-area")
let leaderBoardCont = document.getElementsByClassName("leaderboard-drop")[0]
let difficultyCont = document.getElementById("choosenDiffCont")

let target1 = document.querySelectorAll(".target-out")[0]
let target2 = document.querySelectorAll(".target-out")[1]
let target3 = document.querySelectorAll(".target-out")[2]

let firstTargetFF = document.getElementById("firstTargetff")
let secondTargetFF = document.getElementById("secondTargetff")
let thirdTargetFF = document.getElementById("thirdTargetff")

let target1Top
let target1Right
let target2Top
let target2Right
let target3Top
let target3Right
let targetRed = document.querySelectorAll(".target-out")
let targetBlack = document.querySelectorAll(".target-mid")
let targetWhite = document.querySelectorAll(".target-inside")
let score = 0
let scoreCont = document.querySelector(".final-score")
let combo = 0
let comboInterval = 5000
let timer
let timerInterval
let comboCont = document.getElementById("combo")
let comboRemainVis = document.querySelector(".combo-progress")
let hatralevo
let percent
let hitSound = new Audio("target_hit.mp3")

//INITIALAZION END

target1.style.display = "none"
target2.style.display = "none"
target3.style.display = "none"

//adds score based on which color you click--
function clickDetect() {
    targetRed.forEach(element => element.addEventListener("click", clickTest))
    targetBlack.forEach(element => element.addEventListener("click", clickTest))
    targetWhite.forEach(element => element.addEventListener("click", clickTest))
}
function clickTest(event) {
    switch (event.currentTarget.style.backgroundColor) {
        case "rgb(255, 255, 255)":
            score++
            break;
        case "rgb(0, 0, 0)":
            score++
            break;
        case "rgb(255, 0, 0)":
            score++
            wombo()
            break
        default:
            break;
    }
    if (event.currentTarget.innerHTML.includes('<div class="target-inside" style="background-color: #fff;" id="firstTargetff"></div>')) {
        hit1()
    }
    else if (event.currentTarget.innerHTML.includes('<div class="target-inside" style="background-color: #fff;" id="secondTargetff"></div>')) {
        hit2()
    }
    else if (event.currentTarget.innerHTML.includes('<div class="target-inside" style="background-color: #fff;" id="thirdTargetff"></div>')) {
        hit3()
    }
}
clickDetect()
//--

//displays the difficulty settings
function openSettings() {
    settingsCont.classList.toggle("disBlock")
}
function openLeaderboard() {
    leaderBoardCont.classList.toggle("disBlock")
}

//summons the targets, and resets stats
function startGame() {
    let target1LOR = Math.round(Math.random() * 1)
    if (target1LOR == 0) {
        target1Right = Math.floor(Math.random() * 50)
    }
    else { target1Right = Math.floor(Math.random() * 50) * (-1) }
    let target2LOR = Math.round(Math.random() * 1)
    if (target2LOR == 0) {
        target2Right = Math.floor(Math.random() * 50)
    }
    else { target2Right = Math.floor(Math.random() * 50) * (-1) }
    let target3LOR = Math.round(Math.random() * 1)
    if (target3LOR == 0) {
        target3Right = Math.floor(Math.random() * 50)
    }
    else { target3Right = Math.floor(Math.random() * 50) * (-1) }
    target1Top = Math.floor(Math.random() * 70)
    target2Top = Math.floor(Math.random() * 70)
    target3Top = Math.floor(Math.random() * 70)
    target1.style.display = "none"
    target1.style.top = target1Top + "%"
    target1.style.right = target1Right + "%"
    target1.style.display = "block"
    target2.style.display = "none"
    target2.style.top = target2Top + "%"
    target2.style.right = target2Right + "%"
    target2.style.display = "block"
    target3.style.display = "none"
    target3.style.top = target3Top + "%"
    target3.style.right = target3Right + "%"
    target3.style.display = "block"
    //fadeinTargetReset()
}

//re-summons the targets on hit--
function hit1() {
    playSound()
    target1LOR = Math.round(Math.random() * 1)
    if (target1LOR == 0) {
        target1Right = Math.floor(Math.random() * 50)
    }
    else { target1Right = Math.floor(Math.random() * 50) * (-1) }
    target1Top = Math.floor(Math.random() * 70)
    target1.style.display = "none"
    target1.style.top = target1Top + "%"
    target1.style.right = target1Right + "%"
    target1.style.display = "block"
    //fadeinTargetReset()
}
function hit2() {
    playSound()
    target2LOR = Math.round(Math.random() * 1)
    if (target2LOR == 0) {
        target2Right = Math.floor(Math.random() * 50)
    }
    else { target2Right = Math.floor(Math.random() * 50) * (-1) }
    target2Top = Math.floor(Math.random() * 70)
    target2.style.display = "none"
    target2.style.top = target2Top + "%"
    target2.style.right = target2Right + "%"
    target2.style.display = "block"
    //fadeinTargetReset()
}
function hit3() {
    playSound()
    target3LOR = Math.round(Math.random() * 1)
    if (target3LOR == 0) {
        target3Right = Math.floor(Math.random() * 50)
    }
    else { target3Right = Math.floor(Math.random() * 50) * (-1) }
    target3Top = Math.floor(Math.random() * 70)
    target3.style.display = "none"
    target3.style.top = target3Top + "%"
    target3.style.right = target3Right + "%"
    target3.style.display = "block"
    // fadeinTargetReset()
}
//--

// sound on hitting target
function playSound() {
    hitSound.currentTime = 0.001
    hitSound.play()
}

//limited time combo
function wombo() {
    combo++
    clearTimeout(timer)
    clearInterval(timerInterval)
    comboCont.innerHTML = combo
    timer = setTimeout(womboExp, comboInterval)
    endTime = Date.now() + comboInterval
    timerInterval = setInterval(() => {
        hatralevo = endTime - Date.now()
        percent = (hatralevo / comboInterval) * 100
        comboRemainVis.style.width = percent + "%"
        if (percent >= 75) {
            comboRemainVis.style.backgroundColor = "limegreen"
        }
        else if (percent >= 40) {
            comboRemainVis.style.backgroundColor = "#faa507"
        }
        else if (percent >= 3) {
            comboRemainVis.style.backgroundColor = "#df2d02"
        }
    }, 50)
}
//when the combo expires resets targets, gives leaderboard form
function womboExp() {
    /*if (combo > tempCombo) { tempCombo = combo }*/
    tempScore = score
    combo = 0
    comboCont.innerHTML = combo
    scoreCont.innerHTML = 'Your score: ' + score
    score = 0
    target1.style.display = "none"
    target2.style.display = "none"
    target3.style.display = "none"
    clearInterval(timerInterval)
    comboRemainVis.style.width = "100%"
    comboRemainVis.style.backgroundColor = "limegreen"
    saveRunCont.style.display = "block"

}

//saves the user to localstorage
function submitTheForm() {
    currentUser.name = formNameInp.value
    /* currentUser.highCombo = tempCombo*/
    currentUser.highScore = tempScore
    currentUser.diff = difficulty
    localStorage.setItem("currentUser", JSON.stringify(currentUser))
    saveRunCont.style.display = "none"
    addPlayer(currentUser.name, currentUser.highScore, currentUser.diff)
    assessLeaderboard()

}

// closes form without saving
function submitTheFormNO() {
    saveRunCont.style.display = "none"

}

//choosing difficulty
let babyDiff = document.getElementById("baby")
let tetrisDiff = document.getElementById("tetris")
let fineDiff = document.getElementById("fine")
let prefireDiff = document.getElementById("prefire")
let rainboltDiff = document.getElementById("rainbolt")

/*
if (babyDiff.checked) {
    difficulty = "baby"
}
else if (tetrisDiff.checked) {
    difficulty = "tetris"
}
else if (fineDiff.checked) {
    difficulty = "fine"
}
else if (prefireDiff.checked) {
    difficulty = "prefire"
}
else if (rainboltDiff.checked) {
    difficulty = "rainbolt"
}
*/
function checkDiff() {
    difficulty = babyDiff.checked ? "baby" :
        tetrisDiff.checked ? "tetris" :
            fineDiff.checked ? "fine" :
                prefireDiff.checked ? "prefire" :
                    rainboltDiff.checked ? "rainbolt" : "default"
    console.log("Difficulty set to: " + difficulty)

    switch (difficulty) {
        case "baby":
            difficultyCont.innerHTML = "Difficulty: Baby"
            comboInterval = 5000
            break;
        case "tetris":
            difficultyCont.innerHTML = "Difficulty: Tetris"
            comboInterval = 4000
            break;
        case "fine":
            difficultyCont.innerHTML = "Difficulty: Fine"
            comboInterval = 2500
            break;
        case "prefire":
            difficultyCont.innerHTML = "Difficulty: Prefire"
            comboInterval = 1000
            break;
        case "rainbolt":
            difficultyCont.innerHTML = "Difficulty: Rainbolt"
            comboInterval = 700
            break;
        default:
            break;
    }
}



// creating users with object constructor function
// leaderboard mukodese
//not working properly -- working on it boss
let players;


function saveLeaderboard() {
    localStorage.setItem("leaderboard", JSON.stringify(players))

}
function loadLeaderboard() {
    return JSON.parse(localStorage.getItem("leaderboard") || "[]")

    //the || "[]" makes it run, even when no items at under "leaderboard"

}
function addPlayer(nev, magasPont, diff) {
    players = loadLeaderboard()
    players.push({
        name: nev,
        score: magasPont,
        difficulty: diff

    })

    saveLeaderboard()
}

//NO DUPE NAMES

let babyScores = []
let tetrisScores = []
let fineScores = []
let prefireScores = []
let rainboltScores = []



function leaderboardTest() {
    babyScores = [];
    tetrisScores = [];
    fineScores = [];
    prefireScores = [];
    rainboltScores = [];
    for (let i = 0; i < loadLeaderboard().length; i++) {
        switch (loadLeaderboard()[i].difficulty) {
            case "baby":
                babyScores.push([JSON.stringify(loadLeaderboard()[i].name), parseInt(JSON.stringify(loadLeaderboard()[i].score))])
                console.log((i + 1) + " " + JSON.stringify(loadLeaderboard()[i]))
                break;
            case "tetris":
                tetrisScores.push([JSON.stringify(loadLeaderboard()[i].name), parseInt(JSON.stringify(loadLeaderboard()[i].score))])
                console.log((i + 1) + " " + JSON.stringify(loadLeaderboard()[i]))
                break
            case "fine":
                fineScores.push([JSON.stringify(loadLeaderboard()[i].name), parseInt(JSON.stringify(loadLeaderboard()[i].score))])
                console.log((i + 1) + " " + JSON.stringify(loadLeaderboard()[i]))
                break
            case "prefire":
                prefireScores.push([JSON.stringify(loadLeaderboard()[i].name), parseInt(JSON.stringify(loadLeaderboard()[i].score))])
                console.log((i + 1) + " " + JSON.stringify(loadLeaderboard()[i]))
                break
            case "rainbolt":
                rainboltScores.push([JSON.stringify(loadLeaderboard()[i].name), parseInt(JSON.stringify(loadLeaderboard()[i].score))])
                console.log((i + 1) + " " + JSON.stringify(loadLeaderboard()[i]))
            default:
                break;
        }
    }
}

// trying to sort this stupid array
// sorting works actually

function sortBabies() {
    let temporarySomething = []
    for (let i = 0; i < babyScores.length; i++) {
        {
            for (let j = 0; j < babyScores.length - 1; j++)
                if (babyScores[j][1] < babyScores[j + 1][1]) {
                    console.log("lefutottam")
                    temporarySomething = babyScores[j]
                    babyScores[j] = babyScores[j + 1]
                    babyScores[j + 1] = temporarySomething
                }
        }

    }
}
function sortTetris() {
    let temporarySomething = []
    for (let i = 0; i < tetrisScores.length; i++) {
        {
            for (let j = 0; j < tetrisScores.length - 1; j++)
                if (tetrisScores[j][1] < tetrisScores[j + 1][1]) {
                    console.log("lefutottam")
                    temporarySomething = tetrisScores[j]
                    tetrisScores[j] = tetrisScores[j + 1]
                    tetrisScores[j + 1] = temporarySomething
                }
        }
    }
}
function sortFine() {
    let temporarySomething = []
    for (let i = 0; i < fineScores.length; i++) {
        {
            for (let j = 0; j < fineScores.length - 1; j++)
                if (fineScores[j][1] < fineScores[j + 1][1]) {
                    console.log("lefutottam")
                    temporarySomething = fineScores[j]
                    fineScores[j] = fineScores[j + 1]
                    fineScores[j + 1] = temporarySomething
                }
        }
    }
}
function sortPrefire() {
    let temporarySomething = []
    for (let i = 0; i < prefireScores.length; i++) {
        {
            for (let j = 0; j < prefireScores.length - 1; j++)
                if (prefireScores[j][1] < prefireScores[j + 1][1]) {
                    console.log("lefutottam")
                    temporarySomething = prefireScores[j]
                    prefireScores[j] = prefireScores[j + 1]
                    prefireScores[j + 1] = temporarySomething
                }
        }
    }
}
function sortRainbolt() {
    let temporarySomething = []
    for (let i = 0; i < rainboltScores.length; i++) {
        {
            for (let j = 0; j < rainboltScores.length - 1; j++)
                if (rainboltScores[j][1] < rainboltScores[j + 1][1]) {
                    console.log("lefutottam")
                    temporarySomething = rainboltScores[j]
                    rainboltScores[j] = rainboltScores[j + 1]
                    rainboltScores[j + 1] = temporarySomething
                }
        }
    }
}




function assessLeaderboard() {

    leaderboardTest()
    sortBabies()
    sortTetris()
    sortFine()
    sortPrefire()
    sortRainbolt()
}

/////////////////////////////
//yt tut clutch, leaderboard using table and expanding it
let tableBody;
let leaderboardTitle;
let row;
let positionCell;
let nameCell;
let scoreCell

// runs through the given sorted data, and inserts 3 rows and cells accordingly
function displayLeaderboard(scores, title) {
    tableBody = document.getElementById("tableBody");
    leaderboardTitle = document.getElementById("leaderboardTitle");
    leaderboardTitle.innerHTML = title + " Leaderboard";
    tableBody.innerHTML = "";

    for (let i = 0; i < 3; i++) {

        row = tableBody.insertRow();

        //place
        positionCell = row.insertCell();
        positionCell.textContent = i + 1;

        // name
        nameCell = row.insertCell();

        //score
        scoreCell = row.insertCell();

        if (scores[i]) {
            nameCell.textContent = scores[i][0];
            scoreCell.textContent = scores[i][1];
        }
        else {
            nameCell.textContent = "---";
            scoreCell.textContent = "---";
        }
    }
}


// changes which difficulty leaderboard should be loaded
function boardSwitchBaby() {
    displayLeaderboard(babyScores, "Baby");
}
function boardSwitchTetris() {
    displayLeaderboard(tetrisScores, "Tetris");
}
function boardSwitchFine() {
    displayLeaderboard(fineScores, "Fine");
}
function boardSwitchPrefire() {
    displayLeaderboard(prefireScores, "Prefire");
}
function boardSwitchRainbolt() {
    displayLeaderboard(rainboltScores, "Rainbolt");
}