let searchInput = document.querySelector('.search-input')
let findMenu = document.querySelector('.find-menu')
let cardMenu = document.querySelector('.card-menu')
let menuNavigation = document.querySelector('.menu-nav')
let themeChoise = document.querySelector('.theme-choise')
let FindBtn = document.querySelector('.find-btn')


let currentMovies = [
    {
        Title: "Начало",
        Year: "2010",
        imdbID: "tt1375666",
        Poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400"
    }
]


function getFavoriteMovies() {
    return JSON.parse(localStorage.getItem('movies')) || []
}

function saveFavoriteMovies(movies) {
    localStorage.setItem('movies', JSON.stringify(movies))
}

function renderMovies(moviesArray) {
    cardMenu.innerHTML = ''
    let html = ''

    let favoriteMovies = getFavoriteMovies()

    if (!moviesArray || moviesArray.length === 0) {
        cardMenu.innerHTML = `<h2 class="error">Ничего не найдено</h2>`
        return
    }

    moviesArray.forEach(item => {
        let posterSrc = item.Poster !== 'N/A' ? item.Poster : 'https://via.placeholder.com/250x350?text=No+Poster'
        let favoriteIs = favoriteMovies.some(movie => movie.imdbID === item.imdbID)

        html += `
        <div class="film-card">
            <img src="${posterSrc}" alt="Постер" class="img">
            <div class="film-description">
                <h3 class="title">${item.Title}</h3>
                <p class="date">${item.Year}</p>
                <div class="description">
                    <span class="grade">ID: ${item.imdbID}</span>
                </div>
            </div>
            <div class="made-favorite">
                <button class="favorite-btn ${favoriteIs ? 'favorite' : ''}" data-id="${item.imdbID}">
                    ${favoriteIs ? '⭐ В избранном' : 'Добавить в избранное'}
                </button>
            </div>
        </div>
        `
    })

    cardMenu.innerHTML = html
}

async function loadMovies(query) {
    if (!query) return; 
    try {
        let response = await fetch(`https://www.omdbapi.com/?apikey=6c382229&s=${query}`)
        let data = await response.json()

        if (data.Response === "True") {
            currentMovies = data.Search
            renderMovies(data.Search)
        } else {
            cardMenu.innerHTML = `<h2 class="error">${data.Error}</h2>` 
        }
        searchInput.focus()

    } 
    catch(error) {
        alert("Произошла ошибка при загрузке данных")
    }
}


function handleSearch() {
    let input = searchInput.value.trim()

    if (input === '') { 
        searchInput.classList.add('error-message')
        return
    }

    searchInput.classList.remove('error-message')
    loadMovies(input)
}

findMenu.addEventListener('click', ({target}) => {
    if (target.classList.contains('find-btn')) {
        handleSearch()
    }
})

searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handleSearch()
    }
})


cardMenu.addEventListener('click', ({target}) => {
    if (target.classList.contains('favorite-btn')) {
        let dataId = target.dataset.id
        let favoriteMovies = getFavoriteMovies()
        let movieIndex = favoriteMovies.findIndex(item => item.imdbID === dataId)

        if (movieIndex !== -1) {

            favoriteMovies.splice(movieIndex, 1)
            saveFavoriteMovies(favoriteMovies)
            
            target.textContent = 'Добавить в избранное'
            target.classList.remove('favorite')


            let activeTab = menuNavigation.querySelector('.nav-btn.active')
            if (activeTab && activeTab.dataset.tab === 'favorites') {
                renderMovies(favoriteMovies)
            }
        } else {

            let chosenMovie = currentMovies.find(item => item.imdbID === dataId)
            
            if (chosenMovie) {
                favoriteMovies.push(chosenMovie)
                saveFavoriteMovies(favoriteMovies)
                target.textContent = '⭐ В избранном'
                target.classList.add('favorite')
            }
        }
    }
})

menuNavigation.addEventListener('click', ({target}) => {
    if (target.classList.contains('nav-btn')) {
        let dataTab = target.dataset.tab
        let activeTab = menuNavigation.querySelector('.nav-btn.active')

        if (activeTab) {
            activeTab.classList.remove('active')
        }
        target.classList.add('active')
   
        if (dataTab === 'home') {
            searchInput.classList.remove('hidden')
            FindBtn.classList.remove('hidden')

            renderMovies(currentMovies)
        } else if (dataTab === 'favorites') {
            searchInput.classList.add('hidden')
            FindBtn.classList.add('hidden')
            let favoriteMovies = getFavoriteMovies()
            renderMovies(favoriteMovies)
        }
    }
})

themeChoise.addEventListener('change', ({target}) => {
    let theme = target.value
    document.body.classList.remove("dark", "light");
    document.body.classList.add(theme);
    localStorage.setItem('theme', theme)
})  

let savedTheme = localStorage.getItem('theme') || 'dark'
document.body.classList.add(savedTheme)
if (themeChoise) themeChoise.value = savedTheme
renderMovies(currentMovies)