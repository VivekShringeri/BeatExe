// js/app.js
import { dataClient } from './dataClient.js';
import { ledger } from './ledger.js'; 

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize Icons & Scroll Effects (keep your existing code here)
    lucide.createIcons();
    setupNavigationScroll();

    // 2. Render Data-Driven Components
    await renderResumeGrid();
    renderJournalPreview();
});

function setupNavigationScroll() {
    const nav = document.getElementById('main-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
    });
}

// Dynamically generate the Horizontal Cards
async function renderResumeGrid() {
    const grid = document.getElementById('resume-grid');
    if (!grid) return;

    // Fetch the stitched data from our service
    const recentItems = await dataClient.getRecentEntities();
    
    // Clear the hardcoded HTML
    grid.innerHTML = '';

    // Generate dynamic cards based on the entity type
    recentItems.forEach(item => {
        let title = '';
        let subtitle = '';

        if (item.type === 'Genre') {
            title = item.data.name;
            subtitle = 'System Root';
        } else if (item.type === 'Artist') {
            title = item.data.name;
            subtitle = item.data.location;
        } else if (item.type === 'Album') {
            title = item.data.title;
            subtitle = `Released: ${item.data.releaseYear}`;
        }

        const cardHTML = `
            <div class="card card-editorial" onclick="window.location.href='view.html?type=${item.type.toLowerCase()}&id=${item.data.slug}'">
                <span class="text-sm text-secondary mb-1 block">${item.type}</span>
                <h4 class="h3 font-serif">${title}</h4>
                <div class="card-footer mt-auto pt-4 flex-between border-t">
                    <span class="text-sm">${subtitle}</span>
                    <i data-lucide="arrow-right" class="icon-sm"></i>
                </div>
            </div>
        `;
        
        // Append to the DOM
        grid.insertAdjacentHTML('beforeend', cardHTML);
    });

    // Re-initialize Lucide icons for the newly injected HTML
    lucide.createIcons();
}

// Render the most recent note on the Front Page
function renderJournalPreview() {
    const journalContainer = document.querySelector('.journal-card');
    if (!journalContainer) return;

    // Grab all saved notes from local memory
    const notes = ledger.getNotes();
    
    // If you haven't written anything yet
    if (notes.length === 0) {
        journalContainer.innerHTML = `
            <div class="flex-between mb-4 text-sm text-secondary font-mono">
                <span>STATUS: EMPTY</span>
            </div>
            <h4 class="font-serif text-lg mb-2">Your Ledger is blank.</h4>
            <p class="text-secondary mb-4 italic">"Start exploring the archive and document your discoveries here."</p>
        `;
        return;
    }

    // Get the most recent note (the last one in the array)
    const latestNote = notes[notes.length - 1];
    
    // Inject your real note into the card
    journalContainer.innerHTML = `
        <div class="flex-between mb-4 text-sm text-secondary font-mono">
            <span>ENTRY_#${String(notes.length).padStart(3, '0')}</span>
            <span>${latestNote.date.toUpperCase()}</span>
        </div>
        <h4 class="font-serif text-lg mb-2">Notes on '${latestNote.entityName}'</h4>
        <p class="text-secondary mb-4 italic">"${latestNote.text}"</p>
    `;
}