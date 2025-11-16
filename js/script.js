let currentSong = new Audio();
let songs;
let currFolder;
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00"
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`
}
async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:8000/${folder}/`)
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response;
    let tds = div.getElementsByTagName("a")
    songs = []
    for (let index = 0; index < tds.length; index++) {
        const element = tds[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
    }

    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li><img class="invert" src="./img/music.svg" alt="">
            <div class="info">
            <div>${song.replaceAll("%20", " ")}</div>
            <div>Roshan</div>
            </div>
            <div class="playnow">
            <span>Play Now</span>
            <img class="invert" src="./img/play.svg" alt="">
            </div></li>`;
    }
    //Attach an event Listner to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            console.log(e.querySelector(".info").firstElementChild.innerHTML)
            playMusic(e.querySelector(".info").firstElementChild.innerHTML)

        })
    })

}
const playMusic = (track, pause = false) => {
    // let audio = new Audio("./songs/" + track)
    currentSong.src = `./${currFolder}/` + track
    if (!pause) {
        currentSong.play()
        play.src = "./img/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:8000/songs/`)
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    let cardContainer = document.querySelector(".cardContainer");
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];


        if (e.href.includes("/songs") && (!e.href.endsWith("/songs"))) {
            let folder = e.href.split("/").slice(-1)[0];
            console.log(folder);
            let a = await fetch(`http://127.0.0.1:8000/songs/${folder}/info.json`)
            let response = await a.json();
            console.log(response);
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                        <div class="play">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                xmlns="https://www.w3.org/2000/svg">
                                <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" ; stroke-width="1.5"
                                    stroke-linejoin="round" />
                            </svg>
                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
        }
    }

    //Load the music when the card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            await getSongs(`songs/${item.currentTarget.dataset.folder}`)
        })
    })
}
async function main() {
    await getSongs("songs/ncs")
    playMusic(songs[0], true)

    //Display all the albumbs on the page
    displayAlbums()

    //Attach an event Listner to play next an dprevious
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "./img/pause.svg"
        }
        else {

            currentSong.pause();
            play.src = "./img/play.svg"
        }
    })

    document.addEventListener("keydown", (e) => {
        if (e.code === 'Space') {
            if (currentSong.paused) {
                currentSong.play();
                play.src = "./img/pause.svg"
            }
            else {
                currentSong.pause();
                play.src = "./img/play.svg"
            }
        }
    })


    //Listen for time update event
    currentSong.addEventListener("timeupdate", () => {
        // console.log(currentSong.currentTime, currentSong.duration);
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    //Add event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        console.log(e);
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    })

    //Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    })

    //Add an event listener to close hamburger
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-130%";
    })

    //Add an event Listener to previous and next
    previous.addEventListener("click", () => {
        currentSong.pause();
        console.log("Previous Clicked");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1]);
        }

    })
    next.addEventListener("click", () => {
        currentSong.pause();
        console.log("Next Clicked");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        }
    })

    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        currentSong.volume = parseInt(e.target.value) / 100;
        console.log(currentSong.volume);

        if (currentSong.volume === 0) {
            volumeimg.src = "./img/mute.svg"
        }
        else {
            volumeimg.src = "./img/volume.svg"
        }
    })

}
main()
// document.addEventListener("keydown", (e) => {
//     if (e.key === 'ArrowUp') {
//         currentSong.volume = Math.min(currentSong.volume + 0.05, 1)
//     }
//     if (e.key === 'ArrowDown') {
//         currentSong.volume = Math.max(currentSong.volume - 0.05, 0)
//     }
// })

// const volumeSlider = document.getElementById("volumeSlider");
// volumeSlider.value = currentSong.volume;

// volumeSlider.addEventListener('input', () => {
//     currentSong.volume = volumeSlider.value;
// })

// currentSong.addEventListener('volumechange', () => {
//     volumeSlider.value = currentSong.volume;
// })
