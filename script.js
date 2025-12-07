const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');
let allMovies = [];

function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';
    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }
    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');
        movieElement.style.marginBottom = '10px';
        
        const movieInfo = document.createElement('p');
        movieInfo.innerHTML = `<strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}`;
        movieInfo.style.display = 'inline';
        movieInfo.style.marginRight = '10px';
        
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.style.marginRight = '5px';
        editBtn.addEventListener('click', function() {
            editMoviePrompt(movie.id, movie.title, movie.year, movie.genre);
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', function() {
            deleteMovie(movie.id);
        });
        
        movieElement.appendChild(movieInfo);
        movieElement.appendChild(editBtn);
        movieElement.appendChild(deleteBtn);
        movieListDiv.appendChild(movieElement);
    });
}

function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies:', error));
}

fetchMovies();

searchInput.addEventListener('input', function() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredMovies = allMovies.filter(movie => {
        const titleMatch = movie.title.toLowerCase().includes(searchTerm);
        const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
        return titleMatch || genreMatch;
    });
    renderMovies(filteredMovies);
});

form.addEventListener('submit', function(event) {
    event.preventDefault();
    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };
    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie),
    })
        .then(response => {
            if (!response.ok) throw new Error('Failed to add movie');
            return response.json();
        })
        .then(() => {
            this.reset();
            fetchMovies();
        })
        .catch(error => console.error('Error adding movie:', error));
});

function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt('Enter new Title:', currentTitle);
    const newYearStr = prompt('Enter new Year:', currentYear);
    const newGenre = prompt('Enter new Genre:', currentGenre);
    if (newTitle && newYearStr && newGenre) {
        const updatedMovie = {
            id: id,
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        };
        updateMovie(id, updatedMovie);
    }
}

function updateMovie(movieId, updatedMovieData) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData),
    })
        .then(response => {
            if (!response.ok) throw new Error('Failed to update movie');
            return response.json();
        })
        .then(() => {
            fetchMovies();
        })
        .catch(error => console.error('Error updating movie:', error));
}

function deleteMovie(movieId) {
    console.log('Deleting movie with ID:', movieId);
    if (confirm('Are you sure you want to delete this movie?')) {
        const deleteUrl = `${API_URL}/${movieId}`;
        console.log('Delete URL:', deleteUrl);
        fetch(deleteUrl, {
            method: 'DELETE',
        })
            .then(response => {
                console.log('Delete response status:', response.status);
                if (!response.ok) throw new Error('Failed to delete movie');
                return response.json();
            })
            .then(() => {
                console.log('Movie deleted successfully');
                fetchMovies();
            })
            .catch(error => {
                console.error('Error deleting movie:', error);
                alert('Failed to delete movie. Check console for details.');
            });
    }
}