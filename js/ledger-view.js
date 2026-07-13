// js/ledger-view.js
import { ledger } from './ledger.js';

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderLedger();
});

function renderLedger() {
    const grid = document.getElementById('ledger-grid');
    const countDisplay = document.getElementById('ledger-count');
    
    // Fetch all notes from memory
    const notes = ledger.getNotes();
    
    // Update the counter at the top of the page
    countDisplay.textContent = notes.length;

    grid.innerHTML = ''; // Clear the grid

    if (notes.length === 0) {
        grid.innerHTML = `
            <div class="col-span-12 text-center py-12">
                <p class="text-secondary text-lg">Your ledger is currently empty.</p>
                <a href="explore.html" class="btn btn-outline mt-4">Explore the Atlas</a>
            </div>
        `;
        return;
    }

    // Reverse the array so the newest notes appear first
    const reversedNotes = [...notes].reverse();

    // Generate HTML for each note
    reversedNotes.forEach((note, index) => {
        // We calculate the Entry Number to make it look official (e.g., ENTRY_#004)
        const entryNum = String(notes.length - index).padStart(3, '0');
        
        const cardHTML = `
            <div class="col-span-4 bento-box border-all p-6 bg-surface flex-column justify-between" id="note-${note.id}">
                <div>
                    <div class="flex-between mb-4 text-sm text-secondary font-mono">
                        <span>ENTRY_#${entryNum}</span>
                        <span>${note.date.toUpperCase()}</span>
                    </div>
                    <h4 class="h3 font-serif mb-2">Notes on '${note.entityName}'</h4>
                    <p class="text-secondary mb-6 italic">"${note.text}"</p>
                </div>
                
                <div class="flex-between border-t pt-4 mt-auto">
                    <button class="btn-ghost text-sm flex-gap align-center delete-note-btn" data-id="${note.id}">
                        <i data-lucide="trash-2" class="icon-sm"></i> Remove
                    </button>
                    <!-- Clicking this takes you back to the artist/album page -->
                    <a href="view.html?type=artist&id=${note.entityId}" class="text-link text-sm">View Record</a>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML('beforeend', cardHTML);
    });

    lucide.createIcons();
    attachDeleteListeners();
}

// Function to handle the trash can buttons
function attachDeleteListeners() {
    const deleteBtns = document.querySelectorAll('.delete-note-btn');
    
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const noteId = e.currentTarget.getAttribute('data-id');
            deleteNote(parseInt(noteId));
        });
    });
}

function deleteNote(idToRemove) {
    let notes = ledger.getNotes();
    // Filter out the note we want to delete
    notes = notes.filter(note => note.id !== idToRemove);
    
    // Save the updated array back to local storage
    localStorage.setItem('beatexe_ledger', JSON.stringify(notes));
    
    // Re-render the page to show the note is gone
    renderLedger();
}