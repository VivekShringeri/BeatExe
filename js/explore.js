// js/explore.js
import { dataClient } from './dataClient.js';

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();

    const grid = document.getElementById('atlas-grid');
    const filterBtns = document.querySelectorAll('#atlas-filters .chip');
    
    // 1. Fetch all data at once
    let masterArchive = [];
    
    try {
        const [genres, artists, albums] = await Promise.all([
            dataClient.fetchCollection('genres'),
            dataClient.fetchCollection('artists'),
            dataClient.fetchCollection('albums')
        ]);

        // Tag each item with its type so we can filter and route correctly
        const taggedGenres = genres.map(g => ({ ...g, _type: 'genre' }));
        const taggedArtists = artists.map(a => ({ ...a, _type: 'artist' }));
        const taggedAlbums = albums.map(a => ({ ...a, _type: 'album' }));

        // Combine into one array
        masterArchive = [...taggedGenres, ...taggedArtists, ...taggedAlbums];
        
        // Render everything initially
        renderGrid(masterArchive, 'all');

    } catch (error) {
        grid.innerHTML = `<p class="text-secondary">Error loading the archive.</p>`;
    }

    // 2. Handle Filter Clicks
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active styling
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            // Get filter value and re-render
            const filterValue = e.target.getAttribute('data-filter');
            renderGrid(masterArchive, filterValue);
        });
    });

    // 3. Render Function
    function renderGrid(data, filter) {
        grid.innerHTML = ''; // Clear current grid

        // Filter the data
        const filteredData = filter === 'all' 
            ? data 
            : data.filter(item => item._type === filter);

        if (filteredData.length === 0) {
            grid.innerHTML = `<p class="text-secondary col-span-12">No records found for this category.</p>`;
            return;
        }

        // Build HTML for each card
        filteredData.forEach(item => {
            let title = item.name || item.title;
            let subtitle = item.location || (item.releaseYear ? `Released: ${item.releaseYear}` : 'System Root');

            const cardHTML = `
                <div class="col-span-4 bento-box border-all p-6 bg-surface cursor-pointer" onclick="window.location.href='view.html?type=${item._type}&id=${item.slug}'">
                    <span class="text-sm text-secondary uppercase-spaced mb-2 block">${item._type}</span>
                    <h4 class="h3 font-serif mb-4">${title}</h4>
                    <span class="text-sm text-secondary flex-between border-t pt-4">
                        ${subtitle}
                        <i data-lucide="arrow-up-right" class="icon-sm"></i>
                    </span>
                </div>
            `;
            grid.insertAdjacentHTML('beforeend', cardHTML);
        });

        lucide.createIcons();
    }
});