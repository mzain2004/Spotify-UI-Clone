let currentSong = new Audio();
let songs;
let currFolder;
let currentTrack;

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// Each album folder lists its songs in info.json, so any static host works,
// GitHub Pages included. All paths are relative to index.html.
async function getSongs(folder) {
    currFolder = folder;
    const response = await fetch(`${folder}/info.json`);
    const album = await response.json();
    songs = album.songs;

    const songUL = document.querySelector(".songList ul");
    songUL.replaceChildren(...songs.map(song => {
        const li = document.createElement("li");
        li.innerHTML = `<img class="invert" width="34" src="img/music.svg" alt="">
            <div class="info">
                <div></div>
                <div></div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>`;
        const [name, albumName] = li.querySelectorAll(".info div");
        name.textContent = songTitle(song);
        albumName.textContent = album.title;
        li.addEventListener("click", () => playMusic(song));
        return li;
    }));

    return songs;
}

function songTitle(file) {
    return file.replace(/\.mp3$/i, "").replaceAll("_", " ");
}

const playMusic = (track, pause = false) => {
    currentTrack = track;
    currentSong.src = `${currFolder}/${encodeURIComponent(track)}`;
    document.querySelector(".songinfo").textContent = songTitle(track);
    document.querySelector(".songtime").textContent = "00:00 / 00:00";

    if (!pause) {
        // Browsers may refuse to play before the first click
        currentSong.play().catch(() => {});
    }
};

// Plays the song this many places away, if there is one
function skip(step) {
    const index = songs.indexOf(currentTrack) + step;
    if (index >= 0 && index < songs.length) playMusic(songs[index]);
}

async function displayAlbums() {
    let a = await fetch("Songs/index.json");
    let albums = await a.json();

    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const album of albums) {
        let folder = album.folder;
        cardContainer.innerHTML += `<div data-folder="${folder}" class="card">
            <div class="play">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                        stroke-linejoin="round" />
                </svg>
            </div>
            <img src="Songs/${folder}/cover.jpg" alt="">
            <h2>${album.title}</h2>
            <p>${album.description}</p>
        </div>`;
    }

    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`Songs/${item.currentTarget.dataset.folder}`);
            playMusic(songs[0]);
        });
    });
}

async function main() {
    songs = await getSongs("Songs/ncs");
    if (songs.length > 0) {
        playMusic(songs[0], true);
    }

    await displayAlbums();

    play.addEventListener("click", () => {
        if (currentSong.paused) currentSong.play().catch(() => {});
        else currentSong.pause();
    });

    // The button follows the player, whatever started or stopped it
    currentSong.addEventListener("play", () => { play.src = "img/pause.svg"; });
    currentSong.addEventListener("pause", () => { play.src = "img/play.svg"; });
    currentSong.addEventListener("ended", () => skip(1));
    currentSong.addEventListener("loadedmetadata", () => {
        document.querySelector(".songtime").textContent =
            `00:00 / ${secondsToMinutesSeconds(currentSong.duration)}`;
    });

    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
        const played = currentSong.currentTime / currentSong.duration || 0;
        document.querySelector(".circle").style.left = played * 100 + "%";
    });

    document.querySelector(".seekbar").addEventListener("click", e => {
        if (isNaN(currentSong.duration)) return;
        let percent = ((e.clientX - e.currentTarget.getBoundingClientRect().left) / e.currentTarget.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    previous.addEventListener("click", () => skip(-1));
    next.addEventListener("click", () => skip(1));

    document.querySelector(".range input").addEventListener("input", (e) => {
        currentSong.volume = parseInt(e.target.value) / 100;
        document.querySelector(".volume>img").src = currentSong.volume > 0 ? "img/volume.svg" : "img/mute.svg";
    });

    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg");
            currentSong.volume = 0;
            document.querySelector(".range input").value = 0;
        } else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg");
            currentSong.volume = 0.1;
            document.querySelector(".range input").value = 10;
        }
    });
}

main();
