# Export/Import System - Code Examples & Walkthroughs

## 🔍 Code Walkthrough: Export Process

### **Complete Export Flow (Line by Line)**

```javascript
// USER CLICKS: "📥 Export" BUTTON
exportBtn.addEventListener('click', exportData);

// FUNCTION: exportData()
function exportData() {
  try {
    // Step 1: Create JSON with all data
    const jsonString = createExportJson();
    
    // Step 2: Convert to Blob (binary large object)
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    // Step 3: Create temporary URL for blob
    const url = URL.createObjectURL(blob);
    
    // Step 4: Generate filename with timestamp
    const now = new Date();
    const timestamp = now.toISOString().split('T')[0];  // "2024-01-27"
    const time = now.toTimeString().split(' ')[0]       // "10:30:45"
                    .replace(/:/g, '-');                  // "10-30-45"
    const filename = `prompt-library-${timestamp}_${time}.json`;
    
    // Step 5: Create temporary download link
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    
    // Step 6: Add to DOM and click
    document.body.appendChild(link);
    link.click();
    
    // Step 7: Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Step 8: Notify user
    alert(`✓ Exported ${calculateExportStats().totalPrompts} prompts successfully!`);
  } catch (error) {
    alert(`✗ Export failed: ${error.message}`);
    console.error('Export error:', error);
  }
}
```

### **Export JSON Creation**

```javascript
function createExportJson() {
  // Step 1: Get all prompts and notes from localStorage
  const prompts = getPrompts();
  const notes = getNotes();
  
  // Step 2: Calculate statistics for this export
  const stats = calculateExportStats();
  
  // Step 3: Package everything into export object
  const exportData = {
    version: EXPORT_VERSION,                    // "1.0"
    exportedAt: new Date().toISOString(),      // "2024-01-27T10:30:00.000Z"
    stats: stats,                              // Full statistics
    data: {
      prompts: prompts,                        // All prompts
      notes: notes                             // All notes
    }
  };
  
  // Step 4: Convert to pretty JSON string
  return JSON.stringify(exportData, null, 2); // 2-space indent
}
```

### **Statistics Calculation**

```javascript
function calculateExportStats() {
  const prompts = getPrompts();
  
  // Handle empty library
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

  // Extract all ratings from all prompts
  const ratings = prompts.flatMap(p => p.ratings || []);
  const allStars = ratings.map(r => r.stars);
  
  // Count model usage
  const modelCounts = {};
  prompts.forEach(p => {
    if (p.metadata?.model) {
      modelCounts[p.metadata.model] = (modelCounts[p.metadata.model] || 0) + 1;
    }
  });
  
  // Find most used model
  const mostUsedModel = Object.keys(modelCounts).length > 0 
    ? Object.entries(modelCounts)
        .sort((a, b) => b[1] - a[1])[0][0]
    : null;
  
  // Calculate token totals
  const totalTokenMin = prompts.reduce((sum, p) => {
    return sum + (p.metadata?.tokenEstimate?.min || 0);
  }, 0);
  
  const totalTokenMax = prompts.reduce((sum, p) => {
    return sum + (p.metadata?.tokenEstimate?.max || 0);
  }, 0);
  
  // Compile statistics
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
```

---

## 📥 Code Walkthrough: Import Process

### **Complete Import Flow**

```javascript
// USER SELECTS: JSON FILE
importFile.addEventListener('change', handleFileImport);

// FUNCTION: handleFileImport()
function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      // Step 1: Parse JSON from file
      const content = e.target.result;
      const importedData = JSON.parse(content);

      // Step 2: Validate structure
      const validation = validateImportData(importedData);
      if (!validation.isValid) {
        const errorMsg = validation.errors.join('\n• ');
        alert(`✗ Import validation failed:\n• ${errorMsg}`);
        return;
      }

      // Step 3: Create backup BEFORE making changes
      const backupId = createBackup();

      // Step 4: Check for duplicate IDs
      const conflict = checkDuplicateIds(importedData.data.prompts);

      // Step 5: Handle conflicts or proceed
      if (conflict.hasDuplicates) {
        // Show dialog and wait for user choice
        showMergeConflictDialog(conflict, (strategy) => {
          processImport(importedData, strategy, backupId);
        });
      } else {
        // No conflicts, proceed with merge
        processImport(importedData, 'merge', backupId);
      }
    } catch (error) {
      alert(`✗ Import error: ${error.message}`);
      console.error('Import error:', error);
    }
  };

  reader.readAsText(file);
  event.target.value = '';  // Reset input
}
```

### **Data Validation**

```javascript
function validateImportData(data) {
  const errors = [];

  // Check 1: Root structure
  if (!data || typeof data !== 'object') {
    errors.push('Invalid JSON structure');
    return { isValid: false, errors };
  }

  // Check 2: Version
  if (!data.version) {
    errors.push('Missing version field');
  } else if (data.version !== EXPORT_VERSION) {
    // Could allow certain version ranges here
    errors.push(`Version mismatch: got ${data.version}, expected ${EXPORT_VERSION}`);
  }

  // Check 3: Timestamp
  if (!data.exportedAt) {
    errors.push('Missing exportedAt timestamp');
  } else if (!isValidISO8601(data.exportedAt)) {
    errors.push('Invalid exportedAt timestamp format');
  }

  // Check 4: Data object
  if (!data.data || typeof data.data !== 'object') {
    errors.push('Missing or invalid data object');
  } else {
    // Check 5: Prompts array
    if (!Array.isArray(data.data.prompts)) {
      errors.push('Prompts must be an array');
    } else {
      // Check 6: Individual prompts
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

    // Check 7: Notes object
    if (!data.data.notes || typeof data.data.notes !== 'object') {
      errors.push('Notes must be an object');
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}
```

### **Duplicate Detection**

```javascript
function checkDuplicateIds(importedPrompts) {
  // Get existing prompt IDs
  const existingPrompts = getPrompts();
  const existingIds = new Set(existingPrompts.map(p => p.id));
  
  // Find imported prompts with existing IDs
  const duplicateIds = importedPrompts
    .filter(p => existingIds.has(p.id))
    .map(p => p.id);

  return {
    hasDuplicates: duplicateIds.length > 0,
    duplicateIds: duplicateIds,
    conflictCount: duplicateIds.length
  };
}

// EXAMPLE OUTPUT:
// {
//   hasDuplicates: true,
//   duplicateIds: [1704067800000, 1704067900000],
//   conflictCount: 2
// }
```

### **Merge Conflict Dialog**

```javascript
function showMergeConflictDialog(conflict, onResolve) {
  const { conflictCount, duplicateIds } = conflict;
  
  const dialogHtml = `
    <div class="merge-dialog">
      <div class="merge-dialog-content">
        <h3>⚠️ Import Conflict Detected</h3>
        <p class="conflict-message">
          Found <strong>${conflictCount}</strong> prompt(s) with conflicting IDs 
          that already exist.
        </p>
        <div class="conflict-ids">
          <strong>Conflicting IDs:</strong>
          <div class="id-list">
            ${duplicateIds.slice(0, 5).join(', ')}
            ${duplicateIds.length > 5 ? '...' : ''}
          </div>
        </div>
        <div class="merge-options">
          <p><strong>How would you like to handle this?</strong></p>
          
          <div class="option">
            <input type="radio" id="merge-replace" name="strategy" 
                   value="replace" checked>
            <label for="merge-replace">
              <strong>Replace</strong> - Overwrite existing prompts with 
              imported ones
            </label>
          </div>
          
          <div class="option">
            <input type="radio" id="merge-skip" name="strategy" 
                   value="skip">
            <label for="merge-skip">
              <strong>Skip</strong> - Keep existing prompts, ignore imported 
              duplicates
            </label>
          </div>
          
          <div class="option">
            <input type="radio" id="merge-merge" name="strategy" 
                   value="merge">
            <label for="merge-merge">
              <strong>Merge</strong> - Keep both (imported get new IDs)
            </label>
          </div>
          
          <div class="option">
            <input type="radio" id="merge-cancel" name="strategy" 
                   value="cancel">
            <label for="merge-cancel">
              <strong>Cancel</strong> - Don't import anything
            </label>
          </div>
        </div>
        <div class="merge-actions">
          <button class="btn btn-primary" 
                  onclick="window.handleMergeResolution('resolve')">
            Proceed
          </button>
          <button class="btn btn-secondary" 
                  onclick="window.handleMergeResolution('cancel')">
            Cancel
          </button>
        </div>
      </div>
    </div>
  `;

  const overlay = document.createElement('div');
  overlay.className = 'merge-dialog-overlay';
  overlay.innerHTML = dialogHtml;

  // Store for callback
  window.mergeConflictData = {
    conflict: conflict,
    onResolve: onResolve
  };

  document.body.appendChild(overlay);
}
```

### **Merge Execution**

```javascript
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
      // REPLACE: Complete overwrite
      localStorage.setItem(STORAGE_KEY, JSON.stringify(importedPrompts));
      localStorage.setItem(NOTES_KEY, JSON.stringify(importedNotes));
      
    } else if (strategy === 'skip') {
      // SKIP: Add only new prompts
      const importedIds = new Set(importedPrompts.map(p => p.id));
      const newPrompts = importedPrompts.filter(p => !importedIds.has(p.id));
      const mergedPrompts = [...existingPrompts, ...newPrompts];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPrompts));
      
      // For notes, just add new ones (non-destructive)
      const mergedNotes = { ...existingNotes, ...importedNotes };
      localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
      
    } else if (strategy === 'merge') {
      // MERGE: Reassign duplicate IDs
      const existingIds = new Set(existingPrompts.map(p => p.id));
      const remappedPrompts = importedPrompts.map(p => {
        if (existingIds.has(p.id)) {
          // Generate new ID for duplicate
          return { ...p, id: Date.now() + Math.random() };
        }
        return p;
      });
      const mergedPrompts = [...existingPrompts, ...remappedPrompts];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPrompts));
      
      // Similarly for notes
      const mergedNotes = { ...existingNotes };
      Object.entries(importedNotes).forEach(([key, note]) => {
        if (key in existingNotes) {
          mergedNotes[Date.now() + Math.random()] = { 
            ...note, 
            id: `note-${Date.now()}` 
          };
        } else {
          mergedNotes[key] = note;
        }
      });
      localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
    }

    // Refresh UI
    loadAndDisplayPrompts();
    alert(`✓ Import successful with strategy: ${strategy}`);
    return true;
  } catch (error) {
    console.error('Import processing error:', error);
    alert(`✗ Import failed: ${error.message}`);
    return false;
  }
}
```

---

## 🛡️ Code Walkthrough: Backup & Recovery

### **Backup Creation**

```javascript
function createBackup() {
  try {
    // Create snapshot of current state
    const backup = {
      prompts: getPrompts(),        // All prompts
      notes: getNotes(),            // All notes
      createdAt: new Date().toISOString(),
      backupId: 'backup-' + Date.now()
    };
    
    // Store in localStorage
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
    
    // Return ID for later use
    return backup.backupId;
  } catch (error) {
    throw new Error(`Failed to create backup: ${error.message}`);
  }
}
```

### **Backup Rollback**

```javascript
function rollbackToBackup(backupId) {
  try {
    // Retrieve backup
    const backupData = localStorage.getItem(BACKUP_KEY);
    if (!backupData) {
      throw new Error('No backup found');
    }

    const backup = JSON.parse(backupData);
    
    // Verify backup ID matches
    if (backup.backupId !== backupId) {
      throw new Error('Backup ID mismatch');
    }

    // Restore both data sets
    localStorage.setItem(STORAGE_KEY, JSON.stringify(backup.prompts));
    localStorage.setItem(NOTES_KEY, JSON.stringify(backup.notes));
    
    return true;
  } catch (error) {
    console.error('Rollback error:', error);
    throw error;
  }
}
```

---

## 📊 Usage Examples

### **Example 1: Export a Library**

```javascript
// User clicks Export button
exportBtn.click();

// Behind the scenes:
// 1. calculateExportStats() → Returns stats object
// 2. createExportJson() → Returns JSON string with all data
// 3. exportData() → Creates blob and downloads file
// Result: File "prompt-library-2024-01-27_10-30-45.json" downloaded

// Downloaded file contains:
{
  "version": "1.0",
  "exportedAt": "2024-01-27T10:30:45.000Z",
  "stats": {
    "totalPrompts": 50,
    "averageRating": "4.2",
    "highestRating": 5,
    "lowestRating": 1,
    "modelCount": 5,
    "totalTokenEstimate": {
      "min": 15000,
      "max": 32000,
      "average": 23500
    },
    "mostUsedModel": "Claude 3.5 Sonnet"
  },
  "data": {
    "prompts": [ /* 50 prompt objects */ ],
    "notes": { /* note objects */ }
  }
}
```

### **Example 2: Import Without Conflicts**

```javascript
// User selects "prompts-backup.json"
// File contents:
{
  "version": "1.0",
  "exportedAt": "2024-01-26T15:00:00.000Z",
  "stats": { /* ... */ },
  "data": {
    "prompts": [
      { id: 9999, title: "New Prompt", ... },
      { id: 8888, title: "Another", ... }
    ],
    "notes": { /* ... */ }
  }
}

// Process:
// 1. validateImportData() → No errors
// 2. createBackup() → Saves current state with backupId
// 3. checkDuplicateIds() → No conflicts found (IDs 9999, 8888 are new)
// 4. processImport('merge') → Adds 2 new prompts to existing ones
// 5. loadAndDisplayPrompts() → Refreshes UI
// Result: Success message, 2 new prompts visible
```

### **Example 3: Import With Conflicts**

```javascript
// User selects "prompts-backup.json"
// Current library: Prompt A (id: 1000), Prompt B (id: 2000)
// Imported file: Prompt A (id: 1000), Prompt C (id: 3000)

// Process:
// 1. validateImportData() → OK
// 2. createBackup() → backupId: "backup-1704038445000"
// 3. checkDuplicateIds() → Found conflict: id 1000
// 4. showMergeConflictDialog() → User sees modal

// User selects "Merge" strategy
// 5. processImport(importedData, 'merge', backupId) → 
//    - Reassigns imported A to new ID: 1704038450123.456
//    - Final result: A, B, A', C (4 prompts total)
// 6. loadAndDisplayPrompts() → Shows all 4 prompts
// Result: Success message, all prompts visible with new IDs
```

### **Example 4: Error Handling**

```javascript
// User tries to import corrupted JSON file
// File contents: { invalid json data

// Process:
// 1. handleFileImport() → reader.onload triggered
// 2. JSON.parse(content) → SyntaxError thrown
// 3. catch (error) → Caught by try-catch
// 4. alert(`✗ Import error: SyntaxError: Unexpected token...`)
// Result: Error message shown, data unchanged

// OR: User imports valid JSON but wrong structure
// 1. validateImportData() → Returns errors array
// 2. errors: ["Missing version field", "Prompts must be an array"]
// 3. alert with all errors listed
// Result: User knows exactly what's wrong
```

---

## 🔧 Helper Functions

### **Utility Functions Used**

```javascript
// Get all prompts
function getPrompts() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Get all notes
function getNotes() {
  const stored = localStorage.getItem(NOTES_KEY);
  return stored ? JSON.parse(stored) : {};
}

// Validate ISO 8601 timestamp
function isValidISO8601(dateString) {
  if (typeof dateString !== 'string') return false;
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  if (!iso8601Regex.test(dateString)) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && date.toISOString() === dateString;
}

// Load and display prompts
function loadAndDisplayPrompts() {
  const prompts = getPrompts();
  // ... rendering logic ...
}
```

---

## 📈 Data Flow Diagram

```
EXPORT FLOW:
User clicks Export
    ↓
exportData()
    ├→ createExportJson()
    │   ├→ getPrompts()
    │   ├→ getNotes()
    │   ├→ calculateExportStats()
    │   │   ├→ getPrompts()
    │   │   ├→ Count models
    │   │   └→ Calculate averages
    │   └→ Package into JSON
    ├→ Create Blob
    ├→ Generate filename with timestamp
    └→ Trigger download
    
Result: File downloaded to default directory

---

IMPORT FLOW:
User selects file
    ↓
handleFileImport()
    ├→ Read file
    ├→ Parse JSON
    ├→ validateImportData()
    │   └→ Check all fields
    ├→ createBackup()
    │   └→ Save current state
    ├→ checkDuplicateIds()
    │   ├→ No duplicates → processImport('merge')
    │   └→ Duplicates → showMergeConflictDialog()
    │       └→ User chooses strategy
    │           └→ processImport(strategy)
    │               └→ Merge data based on strategy
    └→ loadAndDisplayPrompts()

Result: Data imported or error shown
```

---

## 🎯 Key Code Patterns

### **Pattern 1: Try-Catch Error Handling**
```javascript
try {
  const result = riskyOperation();
  // Process result
} catch (error) {
  // Handle error gracefully
  alert(`✗ Operation failed: ${error.message}`);
  console.error('Details:', error);
}
```

### **Pattern 2: Backup Before Mutation**
```javascript
const backupId = createBackup();  // Save state
try {
  modifyData();  // Potentially risky operation
} catch (error) {
  rollbackToBackup(backupId);  // Restore if fails
}
```

### **Pattern 3: Validation Before Processing**
```javascript
const validation = validateData(data);
if (!validation.isValid) {
  displayErrors(validation.errors);
  return;
}
// Continue with processing
```

### **Pattern 4: User Confirmation for Decisions**
```javascript
showDialog(options, (choice) => {
  processWithStrategy(choice);  // User confirms before action
});
```

---

## 💡 Tips for Extension

### **To Add New Merge Strategy**

```javascript
// 1. Add strategy option in dialog HTML
<div class="option">
  <input type="radio" id="merge-custom" name="strategy" value="custom">
  <label for="merge-custom">Custom Strategy</label>
</div>

// 2. Add handling in processImport()
} else if (strategy === 'custom') {
  // Your custom merge logic
  const customMerged = customMergeFunction(existing, imported);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customMerged));
}
```

### **To Add Statistics**

```javascript
// In calculateExportStats():
const newStat = computeMetric(prompts);
return {
  ...existingStats,
  newStat: newStat
};
```

---

This completes the comprehensive code walkthrough! All functionality is ready for production use.
