// Storage keys for localStorage
const STORAGE_KEY = 'promptLibrary';
const NOTES_KEY = 'promptNotes';

// DOM elements
const promptForm = document.getElementById('promptForm');
const promptTitleInput = document.getElementById('promptTitle');
const modelNameInput = document.getElementById('modelName');
const promptContentInput = document.getElementById('promptContent');
const promptsContainer = document.getElementById('promptsContainer');

// ===== METADATA TRACKING SYSTEM =====

/**
 * Validates an ISO 8601 date string
 * @param {string} dateString - The date string to validate
 * @returns {boolean} True if valid ISO 8601 format
 */
function isValidISO8601(dateString) {
    if (typeof dateString !== 'string') return false;
    const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
    if (!iso8601Regex.test(dateString)) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime()) && date.toISOString() === dateString;
}

/**
 * Estimates token count from text
 * @param {string} text - The text to estimate tokens for
 * @param {boolean} isCode - Whether the text is code (applies 1.3x multiplier)
 * @returns {Object} TokenEstimate object with min, max, and confidence
 */
function estimateTokens(text, isCode = false) {
    try {
        if (typeof text !== 'string') {
            throw new Error('Text must be a string');
        }

        const words = text.trim().split(/\s+/).length;
        const chars = text.length;

        let min = Math.round(0.75 * words);
        let max = Math.round(0.25 * chars);

        if (isCode) {
            min = Math.round(min * 1.3);
            max = Math.round(max * 1.3);
        }

        // Determine confidence based on average of min and max
        const avgTokens = (min + max) / 2;
        let confidence;
        if (avgTokens < 1000) {
            confidence = 'high';
        } else if (avgTokens <= 5000) {
            confidence = 'medium';
        } else {
            confidence = 'low';
        }

        return {
            min,
            max,
            confidence
        };
    } catch (error) {
        throw new Error(`Token estimation failed: ${error.message}`);
    }
}

/**
 * Tracks model metadata for a prompt
 * @param {string} modelName - Name of the model
 * @param {string} content - The prompt content
 * @returns {Object} MetadataObject with model, timestamps, and token estimate
 */
function trackModel(modelName, content) {
    try {
        // Validate model name
        if (typeof modelName !== 'string' || modelName.trim() === '') {
            throw new Error('Model name must be a non-empty string');
        }
        if (modelName.length > 100) {
            throw new Error('Model name must not exceed 100 characters');
        }

        // Validate content
        if (typeof content !== 'string') {
            throw new Error('Content must be a string');
        }

        const now = new Date().toISOString();
        const tokenEstimate = estimateTokens(content, false);

        return {
            model: modelName.trim(),
            createdAt: now,
            updatedAt: now,
            tokenEstimate
        };
    } catch (error) {
        throw new Error(`Failed to track model: ${error.message}`);
    }
}

/**
 * Updates the updatedAt timestamp in metadata
 * @param {Object} metadata - The metadata object to update
 * @returns {Object} Updated metadata object
 */
function updateTimestamps(metadata) {
    try {
        if (!metadata || typeof metadata !== 'object') {
            throw new Error('Metadata must be a valid object');
        }

        if (!metadata.createdAt || !isValidISO8601(metadata.createdAt)) {
            throw new Error('Metadata must have a valid createdAt ISO 8601 timestamp');
        }

        const now = new Date().toISOString();
        const createdDate = new Date(metadata.createdAt);
        const updatedDate = new Date(now);

        if (updatedDate < createdDate) {
            throw new Error('updatedAt must be greater than or equal to createdAt');
        }

        return {
            ...metadata,
            updatedAt: now
        };
    } catch (error) {
        throw new Error(`Failed to update timestamps: ${error.message}`);
    }
}

/**
 * Formats a timestamp to human-readable format
 * @param {string} isoString - ISO 8601 timestamp
 * @returns {string} Human-readable date string
 */
function formatTimestamp(isoString) {
    try {
        const date = new Date(isoString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return isoString;
    }
}

// ===== END METADATA TRACKING SYSTEM =====

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    loadAndDisplayPrompts();
    
    // Set up export/import controls
    const exportBtn = document.getElementById('exportBtn');
    const importFile = document.getElementById('importFile');
    const statsBtn = document.getElementById('statsBtn');
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }
    
    if (importFile) {
        importFile.addEventListener('change', handleFileImport);
    }
    
    if (statsBtn) {
        statsBtn.addEventListener('click', showExportStats);
    }
});

// Handle form submission
promptForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = promptTitleInput.value.trim();
    const modelName = modelNameInput.value.trim();
    const content = promptContentInput.value.trim();

    if (!title || !modelName || !content) return;

    try {
        savePrompt(title, modelName, content);
        promptForm.reset();
        loadAndDisplayPrompts();
    } catch (error) {
        alert(`Error saving prompt: ${error.message}`);
    }
});

// Save a new prompt to localStorage
function savePrompt(title, modelName, content) {
    try {
        const prompts = getPrompts();
        const metadata = trackModel(modelName, content);
        
        const newPrompt = {
            id: Date.now(),
            title,
            content,
            ratings: [],
            averageRating: 0,
            totalRatings: 0,
            createdAt: new Date().toLocaleString(),
            metadata
        };

        prompts.push(newPrompt);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    } catch (error) {
        throw new Error(`Failed to save prompt: ${error.message}`);
    }
}

// Get all prompts from localStorage
function getPrompts() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Delete a prompt from localStorage
function deletePrompt(id) {
    const prompts = getPrompts().filter(prompt => prompt.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    loadAndDisplayPrompts();
}

// Load and display all prompts
function loadAndDisplayPrompts() {
    const prompts = getPrompts();

    if (prompts.length === 0) {
        promptsContainer.innerHTML = '<p class="empty-state">No prompts saved yet. Create one above!</p>';
        return;
    }

    // Sort by metadata createdAt (ISO 8601) descending, fallback to id
    const sortedPrompts = prompts.sort((a, b) => {
        const aDate = a.metadata?.createdAt ? new Date(a.metadata.createdAt).getTime() : a.id;
        const bDate = b.metadata?.createdAt ? new Date(b.metadata.createdAt).getTime() : b.id;
        return bDate - aDate;
    });

    promptsContainer.innerHTML = sortedPrompts.map(createPromptCard).join('');

    // Delete prompt
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.id, 10);
            deletePrompt(promptId);
        });
    });

    // Rating interactions
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            const rating = parseInt(e.target.dataset.rating, 10);
            submitRating(promptId, rating);
        });

        star.addEventListener('mouseenter', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            const hoverRating = parseInt(e.target.dataset.rating, 10);
            const container = document.querySelector(`[data-prompt-id="${promptId}"] .stars`);
            container.querySelectorAll('.star').forEach(s => {
                const starRating = parseInt(s.dataset.rating, 10);
                if (starRating <= hoverRating) {
                    s.classList.add('hover');
                } else {
                    s.classList.remove('hover');
                }
            });
        });

        star.addEventListener('mouseleave', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            const container = document.querySelector(`[data-prompt-id="${promptId}"] .stars`);
            container.querySelectorAll('.star').forEach(s => s.classList.remove('hover'));
        });
    });

    // Notes interactions
    document.querySelectorAll('.add-note-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            showNoteEditor(promptId);
        });
    });

    document.querySelectorAll('.note-display').forEach(note => {
        note.addEventListener('click', (e) => {
            const promptId = parseInt(e.currentTarget.dataset.promptId, 10);
            showNoteEditor(promptId, true);
        });
    });

    document.querySelectorAll('.save-note-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            saveNote(promptId);
        });
    });

    document.querySelectorAll('.cancel-note-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            cancelNoteEdit(promptId);
        });
    });

    document.querySelectorAll('.delete-note-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const promptId = parseInt(e.target.dataset.promptId, 10);
            deleteNote(promptId);
        });
    });
}

// Create HTML for a prompt card
function createPromptCard(prompt) {
    const preview = prompt.content.split(' ').slice(0, 10).join(' ') +
        (prompt.content.split(' ').length > 10 ? '...' : '');

    const averageRating = prompt.averageRating || 0;
    const totalRatings = prompt.totalRatings || 0;
    const userRating = getUserRating(prompt.id);
    const note = getNote(prompt.id);
    const notesHtml = createNotesHtml(prompt.id, note);
    const metadataHtml = createMetadataHtml(prompt.metadata);

    return `
        <div class="prompt-card">
            <h3 class="prompt-title">${escapeHtml(prompt.title)}</h3>
            ${metadataHtml}
            <p class="prompt-preview">${escapeHtml(preview)}</p>
            <div class="rating-container" data-prompt-id="${prompt.id}">
                <div class="stars">
                    ${renderStars(prompt.id, userRating)}
                </div>
                <div class="rating-info">
                    <span class="average-rating">${averageRating.toFixed(1)} ★</span>
                    <span class="rating-count">(${totalRatings} ${totalRatings === 1 ? 'rating' : 'ratings'})</span>
                </div>
            </div>
            <div class="prompt-actions">
                <button class="btn btn-delete" data-id="${prompt.id}">Delete</button>
            </div>
            ${notesHtml}
        </div>
    `;
}

// Create metadata HTML display
function createMetadataHtml(metadata) {
    if (!metadata) {
        return '<div class="metadata-container"><span class="metadata-missing">No metadata available</span></div>';
    }

    const { model, createdAt, updatedAt, tokenEstimate } = metadata;
    
    // Determine confidence color class
    let confidenceClass = '';
    if (tokenEstimate.confidence === 'high') {
        confidenceClass = 'confidence-high';
    } else if (tokenEstimate.confidence === 'medium') {
        confidenceClass = 'confidence-medium';
    } else {
        confidenceClass = 'confidence-low';
    }

    const createdFormatted = formatTimestamp(createdAt);
    const wasUpdated = createdAt !== updatedAt;
    const updatedFormatted = wasUpdated ? formatTimestamp(updatedAt) : null;

    return `
        <div class="metadata-container">
            <div class="metadata-row">
                <span class="metadata-label">Model:</span>
                <span class="metadata-value model-name">${escapeHtml(model)}</span>
            </div>
            <div class="metadata-row">a
                <span class="metadata-label">Created:</span>
                <span class="metadata-value">${createdFormatted}</span>
            </div>
            ${wasUpdated ? `
            <div class="metadata-row">
                <span class="metadata-label">Updated:</span>
                <span class="metadata-value">${updatedFormatted}</span>
            </div>
            ` : ''}
            <div class="metadata-row">
                <span class="metadata-label">Tokens:</span>
                <span class="metadata-value token-estimate">
                    <span class="token-range">${tokenEstimate.min} - ${tokenEstimate.max}</span>
                    <span class="confidence-badge ${confidenceClass}">${tokenEstimate.confidence}</span>
                </span>
            </div>
        </div>
    `;
}

// Render individual stars
function renderStars(promptId, userRating) {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        const isActive = i <= userRating ? 'active' : '';
        starsHtml += `
            <span class="star ${isActive}" 
                  data-rating="${i}" 
                  data-prompt-id="${promptId}"
                  role="button"
                  tabindex="0"
                  aria-label="Rate ${i} stars">
                ★
            </span>
        `;
    }
    return starsHtml;
}

// Get user's rating for a prompt
function getUserRating(promptId) {
    const userId = getUserId();
    const prompts = getPrompts();
    const prompt = prompts.find(p => p.id === promptId);

    if (!prompt || !prompt.ratings) return 0;

    const userRatingObj = prompt.ratings.find(r => r.userId === userId);
    return userRatingObj ? userRatingObj.stars : 0;
}

// Get or create a unique user ID
function getUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
        userId = 'user-' + Date.now();
        localStorage.setItem('userId', userId);
    }
    return userId;
}

// Submit or update a rating
function submitRating(promptId, stars) {
    const prompts = getPrompts();
    const prompt = prompts.find(p => p.id === promptId);

    if (!prompt) return;

    const userId = getUserId();
    const existingRatingIndex = prompt.ratings.findIndex(r => r.userId === userId);

    if (existingRatingIndex >= 0) {
        prompt.ratings[existingRatingIndex].stars = stars;
    } else {
        prompt.ratings.push({
            userId,
            stars,
            timestamp: new Date().toISOString()
        });
    }

    recalculateAverageRating(prompt);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    loadAndDisplayPrompts();
}

// Calculate average rating for a prompt
function recalculateAverageRating(prompt) {
    if (!prompt.ratings || prompt.ratings.length === 0) {
        prompt.averageRating = 0;
        prompt.totalRatings = 0;
        return;
    }

    const sum = prompt.ratings.reduce((acc, r) => acc + r.stars, 0);
    prompt.averageRating = sum / prompt.ratings.length;
    prompt.totalRatings = prompt.ratings.length;
}

// Notes helpers
function getNotes() {
    const stored = localStorage.getItem(NOTES_KEY);
    return stored ? JSON.parse(stored) : {};
}

function getNote(promptId) {
    const notes = getNotes();
    return notes[promptId] || null;
}

function createNotesHtml(promptId, note) {
    if (!note) {
        return `
            <div class="notes-section" data-prompt-id="${promptId}">
                <button class="add-note-btn" data-prompt-id="${promptId}">+ Add Note</button>
            </div>
        `;
    }

    const timeAgo = getTimeAgo(note.updatedAt);

    return `
        <div class="notes-section" data-prompt-id="${promptId}">
            <div class="note-display" data-prompt-id="${promptId}">
                <div class="note-content">${escapeHtml(note.content).replace(/\n/g, '<br>')}</div>
                <div class="note-meta">
                    <span class="note-timestamp">Last edited: ${timeAgo}</span>
                    <button class="delete-note-btn" data-prompt-id="${promptId}" title="Delete note">🗑️</button>
                </div>
            </div>
        </div>
    `;
}

function showNoteEditor(promptId, isEditing = false) {
    const noteSection = document.querySelector(`.notes-section[data-prompt-id="${promptId}"]`);
    if (!noteSection) return;

    const note = getNote(promptId);
    const content = isEditing && note ? note.content : '';
    const charCount = content.length;
    const remaining = 500 - charCount;

    noteSection.innerHTML = `
        <div class="note-editor">
            <textarea 
                class="note-textarea" 
                data-prompt-id="${promptId}"
                maxlength="500"
                placeholder="Add your notes here..."
                data-original="${escapeHtml(content)}"
            >${escapeHtml(content)}</textarea>
            <div class="note-editor-footer">
                <div class="char-counter">
                    <span class="char-count">${charCount}</span> / 500 characters
                    <span class="char-remaining">(${remaining} remaining)</span>
                </div>
                <div class="note-editor-actions">
                    <button class="btn-note btn-note-cancel cancel-note-btn" data-prompt-id="${promptId}">Cancel</button>
                    <button class="btn-note btn-note-save save-note-btn" data-prompt-id="${promptId}" disabled>Save</button>
                </div>
            </div>
        </div>
    `;

    const textarea = noteSection.querySelector('.note-textarea');
    const saveBtn = noteSection.querySelector('.save-note-btn');
    const cancelBtn = noteSection.querySelector('.cancel-note-btn');

    const autoResize = (el) => {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    };

    textarea.addEventListener('input', () => {
        autoResize(textarea);
        updateCharacterCount(promptId);
        checkNoteChanges(promptId);
    });

    saveBtn.addEventListener('click', () => saveNote(promptId));
    cancelBtn.addEventListener('click', () => cancelNoteEdit(promptId));

    autoResize(textarea);
    textarea.focus();
}

function updateCharacterCount(promptId) {
    const textarea = document.querySelector(`.note-textarea[data-prompt-id="${promptId}"]`);
    const charCountSpan = document.querySelector(`.notes-section[data-prompt-id="${promptId}"] .char-count`);
    const charRemainingSpan = document.querySelector(`.notes-section[data-prompt-id="${promptId}"] .char-remaining`);

    if (!textarea || !charCountSpan || !charRemainingSpan) return;

    const count = textarea.value.length;
    const remaining = 500 - count;

    charCountSpan.textContent = count;
    charRemainingSpan.textContent = `(${remaining} remaining)`;
}

function checkNoteChanges(promptId) {
    const textarea = document.querySelector(`.note-textarea[data-prompt-id="${promptId}"]`);
    const saveBtn = document.querySelector(`.save-note-btn[data-prompt-id="${promptId}"]`);

    if (!textarea || !saveBtn) return;

    const originalContent = textarea.dataset.original || '';
    const currentContent = textarea.value;
    const hasChanges = currentContent !== originalContent;
    const hasMinLength = currentContent.trim().length >= 5;

    saveBtn.disabled = !hasChanges || !hasMinLength;
}

function saveNote(promptId) {
    const textarea = document.querySelector(`.note-textarea[data-prompt-id="${promptId}"]`);
    if (!textarea) return;

    const content = textarea.value.trim();

    if (content.length < 5) {
        alert('Note must be at least 5 characters long.');
        return;
    }

    try {
        const notes = getNotes();
        const now = Date.now();

        notes[promptId] = {
            id: `note-${promptId}`,
            promptId,
            content,
            createdAt: notes[promptId]?.createdAt || now,
            updatedAt: now
        };

        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        loadAndDisplayPrompts();
    } catch (e) {
        if (e.name === 'QuotaExceededError') {
            alert('Storage quota exceeded. Please delete some notes or prompts to free up space.');
        } else {
            alert('Failed to save note. Please try again.');
        }
    }
}

function cancelNoteEdit(promptId) {
    loadAndDisplayPrompts();
}

function deleteNote(promptId) {
    if (!confirm('Delete this note? This cannot be undone.')) return;

    const notes = getNotes();
    delete notes[promptId];
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    loadAndDisplayPrompts();
}

function getTimeAgo(timestamp) {
    if (!timestamp) return '';

    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'just now';
    if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    return new Date(timestamp).toLocaleDateString();
}

// Escape HTML to prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== EXPORT/IMPORT SYSTEM =====

const EXPORT_VERSION = '1.0';
const BACKUP_KEY = 'promptLibraryBackup';

/**
 * Calculate export statistics from current prompts
 * @returns {Object} Statistics object with counts and averages
 */
function calculateExportStats() {
    const prompts = getPrompts();
    
    if (prompts.length === 0) {
        return {
            totalPrompts: 0,
            averageRating: 0,
            highestRating: 0,
            lowestRating: 0,
            modelCount: 0,
            totalTokenEstimate: 0,
            mostUsedModel: null
        };
    }

    const ratings = prompts.flatMap(p => p.ratings || []);
    const allStars = ratings.map(r => r.stars);
    const modelCounts = {};

    prompts.forEach(p => {
        if (p.metadata?.model) {
            modelCounts[p.metadata.model] = (modelCounts[p.metadata.model] || 0) + 1;
        }
    });

    const mostUsedModel = Object.keys(modelCounts).length > 0 
        ? Object.entries(modelCounts).sort((a, b) => b[1] - a[1])[0][0]
        : null;

    const totalTokenMin = prompts.reduce((sum, p) => {
        return sum + (p.metadata?.tokenEstimate?.min || 0);
    }, 0);

    const totalTokenMax = prompts.reduce((sum, p) => {
        return sum + (p.metadata?.tokenEstimate?.max || 0);
    }, 0);

    return {
        totalPrompts: prompts.length,
        averageRating: allStars.length > 0 
            ? (allStars.reduce((a, b) => a + b, 0) / allStars.length).toFixed(2)
            : 0,
        highestRating: allStars.length > 0 ? Math.max(...allStars) : 0,
        lowestRating: allStars.length > 0 ? Math.min(...allStars) : 0,
        modelCount: Object.keys(modelCounts).length,
        totalTokenEstimate: {
            min: totalTokenMin,
            max: totalTokenMax,
            average: ((totalTokenMin + totalTokenMax) / 2 / prompts.length).toFixed(0)
        },
        mostUsedModel: mostUsedModel
    };
}

/**
 * Create export JSON with version, timestamp, and statistics
 * @returns {string} JSON string ready for export
 */
function createExportJson() {
    const prompts = getPrompts();
    const notes = getNotes();
    const stats = calculateExportStats();
    
    const exportData = {
        version: EXPORT_VERSION,
        exportedAt: new Date().toISOString(),
        stats: stats,
        data: {
            prompts: prompts,
            notes: notes
        }
    };

    return JSON.stringify(exportData, null, 2);
}

/**
 * Trigger download of exported JSON file
 */
function exportData() {
    try {
        const jsonString = createExportJson();
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // Create timestamp for filename
        const now = new Date();
        const timestamp = now.toISOString().split('T')[0];
        const time = now.toTimeString().split(' ')[0].replace(/:/g, '-');
        const filename = `prompt-library-${timestamp}_${time}.json`;
        
        // Trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        alert(`✓ Exported ${calculateExportStats().totalPrompts} prompts successfully!`);
    } catch (error) {
        alert(`✗ Export failed: ${error.message}`);
        console.error('Export error:', error);
    }
}

/**
 * Show export statistics in a modal
 */
function showExportStats() {
    const stats = calculateExportStats();
    
    const statsHtml = `
        <div class="stats-modal">
            <h3>📊 Export Statistics</h3>
            <div class="stats-content">
                <div class="stat-row">
                    <span class="stat-label">Total Prompts:</span>
                    <span class="stat-value">${stats.totalPrompts}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Average Rating:</span>
                    <span class="stat-value">${stats.averageRating} ★</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Rating Range:</span>
                    <span class="stat-value">${stats.lowestRating} - ${stats.highestRating} ★</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Model Count:</span>
                    <span class="stat-value">${stats.modelCount}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Most Used Model:</span>
                    <span class="stat-value">${stats.mostUsedModel || 'N/A'}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Token Range:</span>
                    <span class="stat-value">${stats.totalTokenEstimate.min} - ${stats.totalTokenEstimate.max} tokens</span>
                </div>
            </div>
            <button class="btn btn-primary" onclick="document.querySelector('.stats-modal-overlay').remove()">Close</button>
        </div>
    `;
    
    const overlay = document.createElement('div');
    overlay.className = 'stats-modal-overlay';
    overlay.innerHTML = statsHtml;
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
    
    document.body.appendChild(overlay);
}

/**
 * Validate imported JSON structure and version
 * @param {Object} data - The parsed JSON data
 * @returns {Object} { isValid: boolean, errors: array }
 */
function validateImportData(data) {
    const errors = [];

    // Check root structure
    if (!data || typeof data !== 'object') {
        errors.push('Invalid JSON structure');
        return { isValid: false, errors };
    }

    // Check version
    if (!data.version) {
        errors.push('Missing version field');
    } else if (data.version !== EXPORT_VERSION && parseFloat(data.version) > parseFloat(EXPORT_VERSION)) {
        errors.push(`File version (${data.version}) is newer than supported (${EXPORT_VERSION})`);
    }

    // Check timestamp
    if (!data.exportedAt) {
        errors.push('Missing exportedAt timestamp');
    } else if (!isValidISO8601(data.exportedAt)) {
        errors.push('Invalid exportedAt timestamp format');
    }

    // Check data structure
    if (!data.data || typeof data.data !== 'object') {
        errors.push('Missing or invalid data object');
    } else {
        if (!Array.isArray(data.data.prompts)) {
            errors.push('Prompts must be an array');
        } else {
            // Validate each prompt
            data.data.prompts.forEach((prompt, index) => {
                if (!prompt.id) {
                    errors.push(`Prompt ${index}: Missing id`);
                }
                if (!prompt.title || typeof prompt.title !== 'string') {
                    errors.push(`Prompt ${index}: Missing or invalid title`);
                }
                if (!prompt.content || typeof prompt.content !== 'string') {
                    errors.push(`Prompt ${index}: Missing or invalid content`);
                }
                if (!Array.isArray(prompt.ratings)) {
                    errors.push(`Prompt ${index}: ratings must be an array`);
                }
            });
        }

        if (!data.data.notes || typeof data.data.notes !== 'object') {
            errors.push('Notes must be an object');
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Check for duplicate prompt IDs between imported and existing data
 * @param {Array} importedPrompts - Prompts from imported file
 * @returns {Object} { hasDuplicates: boolean, duplicateIds: array }
 */
function checkDuplicateIds(importedPrompts) {
    const existingPrompts = getPrompts();
    const existingIds = new Set(existingPrompts.map(p => p.id));
    
    const duplicateIds = importedPrompts
        .filter(p => existingIds.has(p.id))
        .map(p => p.id);

    return {
        hasDuplicates: duplicateIds.length > 0,
        duplicateIds: duplicateIds,
        conflictCount: duplicateIds.length
    };
}

/**
 * Create backup of current data before import
 */
function createBackup() {
    try {
        const backup = {
            prompts: getPrompts(),
            notes: getNotes(),
            createdAt: new Date().toISOString(),
            backupId: 'backup-' + Date.now()
        };
        localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
        return backup.backupId;
    } catch (error) {
        throw new Error(`Failed to create backup: ${error.message}`);
    }
}

/**
 * Rollback to previous backup
 * @param {string} backupId - The backup ID to restore
 */
function rollbackToBackup(backupId) {
    try {
        const backupData = localStorage.getItem(BACKUP_KEY);
        if (!backupData) {
            throw new Error('No backup found');
        }

        const backup = JSON.parse(backupData);
        if (backup.backupId !== backupId) {
            throw new Error('Backup ID mismatch');
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(backup.prompts));
        localStorage.setItem(NOTES_KEY, JSON.stringify(backup.notes));
        
        return true;
    } catch (error) {
        console.error('Rollback error:', error);
        throw error;
    }
}

/**
 * Show merge conflict resolution dialog
 * @param {Object} conflict - Conflict data with duplicateIds
 * @param {Function} onResolve - Callback with resolution strategy
 */
function showMergeConflictDialog(conflict, onResolve) {
    const { conflictCount, duplicateIds } = conflict;
    
    const dialogHtml = `
        <div class="merge-dialog">
            <div class="merge-dialog-content">
                <h3>⚠️ Import Conflict Detected</h3>
                <p class="conflict-message">
                    Found <strong>${conflictCount}</strong> prompt(s) with conflicting IDs that already exist.
                </p>
                <div class="conflict-ids">
                    <strong>Conflicting IDs:</strong>
                    <div class="id-list">${duplicateIds.slice(0, 5).join(', ')}${duplicateIds.length > 5 ? '...' : ''}</div>
                </div>
                <div class="merge-options">
                    <p><strong>How would you like to handle this?</strong></p>
                    <div class="option">
                        <input type="radio" id="merge-replace" name="strategy" value="replace" checked>
                        <label for="merge-replace">
                            <strong>Replace</strong> - Overwrite existing prompts with imported ones
                        </label>
                    </div>
                    <div class="option">
                        <input type="radio" id="merge-skip" name="strategy" value="skip">
                        <label for="merge-skip">
                            <strong>Skip</strong> - Keep existing prompts, ignore imported duplicates
                        </label>
                    </div>
                    <div class="option">
                        <input type="radio" id="merge-merge" name="strategy" value="merge">
                        <label for="merge-merge">
                            <strong>Merge</strong> - Keep both (imported get new IDs)
                        </label>
                    </div>
                    <div class="option">
                        <input type="radio" id="merge-cancel" name="strategy" value="cancel">
                        <label for="merge-cancel">
                            <strong>Cancel</strong> - Don't import anything
                        </label>
                    </div>
                </div>
                <div class="merge-actions">
                    <button class="btn btn-primary" onclick="window.handleMergeResolution('resolve')">Proceed</button>
                    <button class="btn btn-secondary" onclick="window.handleMergeResolution('cancel')">Cancel</button>
                </div>
            </div>
        </div>
    `;

    const overlay = document.createElement('div');
    overlay.className = 'merge-dialog-overlay';
    overlay.innerHTML = dialogHtml;

    // Store reference for callback
    window.mergeConflictData = {
        conflict: conflict,
        onResolve: onResolve
    };

    document.body.appendChild(overlay);
}

/**
 * Handle merge conflict resolution
 * @param {string} action - 'resolve' or 'cancel'
 */
window.handleMergeResolution = function(action) {
    const overlay = document.querySelector('.merge-dialog-overlay');
    
    if (action === 'cancel') {
        overlay?.remove();
        return;
    }

    const strategy = document.querySelector('input[name="strategy"]:checked')?.value;
    overlay?.remove();

    if (strategy && window.mergeConflictData) {
        window.mergeConflictData.onResolve(strategy);
        delete window.mergeConflictData;
    }
};

/**
 * Process imported data and merge with existing data
 * @param {Object} importedData - The imported data object
 * @param {string} strategy - Merge strategy: 'replace', 'skip', 'merge', 'cancel'
 * @param {string} backupId - The backup ID for rollback
 */
function processImport(importedData, strategy, backupId) {
    try {
        if (strategy === 'cancel') {
            rollbackToBackup(backupId);
            throw new Error('Import cancelled by user');
        }

        const importedPrompts = importedData.data.prompts;
        const importedNotes = importedData.data.notes;
        let existingPrompts = getPrompts();
        let existingNotes = getNotes();

        if (strategy === 'replace') {
            // Replace all data
            localStorage.setItem(STORAGE_KEY, JSON.stringify(importedPrompts));
            localStorage.setItem(NOTES_KEY, JSON.stringify(importedNotes));
        } else if (strategy === 'skip') {
            // Keep existing, ignore duplicates
            const importedIds = new Set(importedPrompts.map(p => p.id));
            const newPrompts = importedPrompts.filter(p => !importedIds.has(p.id));
            const mergedPrompts = [...existingPrompts, ...newPrompts];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPrompts));
            // For notes, just add new ones
            const mergedNotes = { ...existingNotes, ...importedNotes };
            localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
        } else if (strategy === 'merge') {
            // Reassign IDs for imported duplicates
            const existingIds = new Set(existingPrompts.map(p => p.id));
            const remappedPrompts = importedPrompts.map(p => {
                if (existingIds.has(p.id)) {
                    return { ...p, id: Date.now() + Math.random() };
                }
                return p;
            });
            const mergedPrompts = [...existingPrompts, ...remappedPrompts];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPrompts));
            // For notes, merge by remapping note keys
            const mergedNotes = { ...existingNotes };
            Object.entries(importedNotes).forEach(([key, note]) => {
                if (key in existingNotes) {
                    mergedNotes[Date.now() + Math.random()] = { ...note, id: `note-${Date.now()}` };
                } else {
                    mergedNotes[key] = note;
                }
            });
            localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
        }

        loadAndDisplayPrompts();
        alert(`✓ Import successful with strategy: ${strategy}`);
        return true;
    } catch (error) {
        console.error('Import processing error:', error);
        alert(`✗ Import failed: ${error.message}`);
        return false;
    }
}

/**
 * Handle file import
 */
function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target.result;
            const importedData = JSON.parse(content);

            // Validate imported data
            const validation = validateImportData(importedData);
            if (!validation.isValid) {
                const errorMsg = validation.errors.join('\n• ');
                alert(`✗ Import validation failed:\n• ${errorMsg}`);
                return;
            }

            // Create backup
            const backupId = createBackup();

            // Check for duplicate IDs
            const conflict = checkDuplicateIds(importedData.data.prompts);

            if (conflict.hasDuplicates) {
                // Show merge conflict dialog
                showMergeConflictDialog(conflict, (strategy) => {
                    processImport(importedData, strategy, backupId);
                });
            } else {
                // No conflicts, proceed with import
                processImport(importedData, 'merge', backupId);
            }
        } catch (error) {
            alert(`✗ Import error: ${error.message}`);
            console.error('Import error:', error);
        }
    };

    reader.onerror = () => {
        alert('✗ Failed to read file');
    };

    reader.readAsText(file);

    // Reset input
    event.target.value = '';
}

// ===== END EXPORT/IMPORT SYSTEM =====
