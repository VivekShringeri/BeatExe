// js/search.js
import { dataClient } from './dataClient.js';

// 1. Inject the Search UI into the page automatically
const searchHTML = `
    <div id="search-overlay" style="display: none; position: fixed; inset: 0; background: rgba(10, 10, 10, 0.98); z-index: 9999; padding: 4rem 2rem; overflow-y: auto; backdrop-filter: blur(10px);">
        <div class="container max-w-content mx-auto relative">
            <button id="close-search" class="btn-ghost" style="position: absolute; right: 0; top: 0; padding: 0.5rem;">Close ✕</button>
            <h2 class="text-sm text-secondary uppercase-spaced mb-4">Search Archive</h2>
            <input type="text" id="search-input" placeholder="Type an artist, album, genre, or story..." style="width: 100%; font-size: 2rem; padding: 1rem 0; border: none; border-bottom: 2px solid var(--text-secondary); background: transparent; color: var(--text-primary); outline: none; margin-bottom: 3rem; font-family: var(--font-serif);">
            <div id="search-results" class="grid-12 bento-layout">
                </div>
        </div>
    </div>
`;
document.body.insertAdjacentHTML('beforeend', searchHTML);

document.addEventListener('DOMContentLoaded', async () => {
    // 2. Grab the elements
    const overlay = document.getElementById('search-overlay');
    const closeBtn = document.getElementById('close-search');
    const searchInput = document.getElementById('search-input');
    const resultsContainer = document.getElementById('search-results');
    
    // Find all search buttons in the navigation
    const searchTriggers = document.querySelectorAll('.nav-actions .btn-icon');

    // 3. Fetch all data for the search index
    let searchIndex = [];
    try {
        const [genres, artists, albums, stories] = await Promise.all([
            dataClient.fetchCollection('genres'),
            dataClient.fetchCollection('artists'),
            dataClient.fetchCollection('albums'),
            dataClient.fetchCollection('stories')
        ]);

        // Tag them so the click routes to the right page
        searchIndex = [
            ...genres.map(item => ({ ...item, _type: 'genre', _url: `view.html?type=genre&id=${item.slug}` })),
            ...artists.map(item => ({ ...item, _type: 'artist', _url: `view.html?type=artist&id=${item.slug}` })),
            ...albums.map(item => ({ ...item, _type: 'album', _url: `view.html?type=album&id=${item.slug}` })),
            ...stories.map(item => ({ ...item, _type: 'story', _url: `story.html?id=${item.slug}` }))
        ];
    } catch (e) {
        console.error("Search index failed to load.");
    }

    // 4. Open/Close Logic
    searchTriggers.forEach(btn => {
        btn.addEventListener('click', () => {
            overlay.style.display = 'block';
            searchInput.focus();
            document.body.style.overflow = 'hidden'; // Stop background scrolling
        });
    });

    closeBtn.addEventListener('click', () => {
        overlay.style.display = 'none';
        searchInput.value = '';
        resultsContainer.innerHTML = '';
        document.body.style.overflow = 'auto';
    });

    // 5. The Live Search Logic
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        resultsContainer.innerHTML = '';

        if (query.length < 2) return; // Wait until 2 letters are typed

        const filtered = searchIndex.filter(item => {
            const title = (item.name || item.title || '').toLowerCase();
            const desc = (item.description || item.bio || item.subtitle || '').toLowerCase();
            return title.includes(query) || desc.includes(query);
        });

        if (filtered.length === 0) {
            resultsContainer.innerHTML = `<p class="col-span-12 text-secondary">No records found for "${query}".</p>`;
            return;
        }

        filtered.forEach(item => {
            const displayTitle = item.name || item.title;
            const cardHTML = `
                <div class="col-span-12 md-col-span-6 bento-box border-all p-4 bg-surface cursor-pointer" onclick="window.location.href='${item._url}'">
                    <span class="text-xs text-secondary uppercase-spaced mb-1 block">${item._type}</span>
                    <h4 class="h4 font-serif">${displayTitle}</h4>
                </div>
            `;
            resultsContainer.insertAdjacentHTML('beforeend', cardHTML);
        });
    });
});