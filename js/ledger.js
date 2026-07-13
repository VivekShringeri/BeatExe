// js/ledger.js

export class LedgerService {
    constructor() {
        this.storageKey = 'beatexe_ledger';
    }

    // Retrieve all saved notes
    getNotes() {
        const notes = localStorage.getItem(this.storageKey);
        return notes ? JSON.parse(notes) : [];
    }

    // Save a new note
    saveNote(entityId, entityName, noteText) {
        const notes = this.getNotes();
        const newNote = {
            id: Date.now(),
            entityId: entityId,
            entityName: entityName,
            text: noteText,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
        
        notes.push(newNote); // Add to the array
        localStorage.setItem(this.storageKey, JSON.stringify(notes)); // Save back to memory
        return newNote;
    }
}

export const ledger = new LedgerService();