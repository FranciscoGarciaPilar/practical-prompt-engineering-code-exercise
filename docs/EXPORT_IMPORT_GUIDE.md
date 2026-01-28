# Export/Import System Documentation

## Overview

A complete export/import system with version control, data validation, conflict resolution, and backup/rollback capabilities for the Prompt Library application.

## System Architecture

### 1. **Export System**

#### Export Data Structure
```json
{
  "version": "1.0",
  "exportedAt": "2024-01-27T10:30:00.000Z",
  "stats": {
    "totalPrompts": 10,
    "averageRating": 4.2,
    "highestRating": 5,
    "lowestRating": 3,
    "modelCount": 5,
    "totalTokenEstimate": {
      "min": 1500,
      "max": 3200,
      "average": 2350
    },
    "mostUsedModel": "Claude 3.5 Sonnet"
  },
  "data": {
    "prompts": [...],
    "notes": {...}
  }
}
```

#### Export Functions

**`calculateExportStats()`**
- Analyzes all prompts and generates statistics
- Computes average ratings, token estimates, and model usage
- Returns stats object for inclusion in export

**`createExportJson()`**
- Creates complete JSON structure with version, timestamp, and statistics
- Includes all prompts and notes from localStorage
- Returns pretty-formatted JSON string

**`exportData()`**
- Triggers download of JSON file
- Filename format: `prompt-library-YYYY-MM-DD_HH-MM-SS.json`
- Shows success notification with prompt count

**`showExportStats()`**
- Displays modal with export statistics
- Shows total prompts, ratings, models, and token estimates
- Allows preview before export

### 2. **Import System**

#### Import Workflow

```
1. User selects file
2. File is read and parsed
3. JSON structure validated
4. Version compatibility checked
5. Duplicate IDs detected
6. Conflict resolution (if needed)
7. Backup created
8. Data merged based on strategy
9. UI updated
```

#### Import Functions

**`validateImportData(data)`**
- Validates JSON structure and required fields
- Checks version compatibility
- Validates timestamp format (ISO 8601)
- Validates prompts array structure
- Returns validation result with error messages

**`checkDuplicateIds(importedPrompts)`**
- Compares imported prompt IDs with existing ones
- Identifies conflicting IDs
- Returns conflict details with count

**`showMergeConflictDialog(conflict, onResolve)`**
- Displays modal with conflict information
- Shows merge strategy options
- Handles user selection
- Triggers appropriate merge function

**`handleMergeResolution(action)`**
- Processes user's merge strategy choice
- Retrieves selected strategy from radio buttons
- Calls processImport with strategy

**`processImport(importedData, strategy, backupId)`**
- Executes merge based on selected strategy
- Implements error recovery
- Updates localStorage
- Refreshes UI

**`handleFileImport(event)`**
- Entry point for file upload
- Reads file content
- Triggers validation pipeline
- Handles all errors gracefully

### 3. **Merge Strategies**

#### Replace Strategy
- **Behavior**: Overwrites all existing data with imported data
- **Use case**: Complete library replacement/restore
- **Risk**: Loses all current data (but backup is created)

#### Skip Strategy
- **Behavior**: Keeps existing prompts, ignores imported duplicates
- **Use case**: Merging with existing library without overwriting
- **Risk**: Imported duplicates are silently skipped

#### Merge Strategy
- **Behavior**: Reassigns IDs to imported duplicates, keeps both sets
- **Use case**: Combining two separate prompt libraries
- **Benefit**: Preserves all data with new IDs

#### Cancel Strategy
- **Behavior**: Aborts import, restores backup
- **Use case**: User changes mind during conflict resolution
- **Result**: No data modified

### 4. **Error Recovery**

#### Backup System

**`createBackup()`**
- Creates snapshot of current data before import
- Stores backup with unique ID and timestamp
- Backs up both prompts and notes
- Returns backup ID for rollback reference

**`rollbackToBackup(backupId)`**
- Restores data from specified backup
- Verifies backup ID matches
- Restores both prompts and notes
- Returns success/failure status

#### Error Handling
- File read errors handled with user notification
- JSON parse errors caught with detailed messages
- Validation errors display all issues
- Merge process failures trigger rollback
- All errors logged to browser console

### 5. **UI Components**

#### Export/Import Controls
```html
<section class="export-import-section">
    <div class="export-import-controls">
        <button id="exportBtn">📥 Export</button>
        <label for="importFile">📤 Import</label>
        <input type="file" id="importFile" accept=".json">
        <button id="statsBtn">📊 Stats</button>
    </div>
</section>
```

#### Export Statistics Modal
- Displays before export
- Shows 7 key statistics
- Allows user to verify data
- Provides confidence in export

#### Merge Conflict Dialog
- Shows conflicting IDs (up to 5)
- Displays 4 merge strategy options
- Explains each strategy clearly
- Has Proceed/Cancel actions

#### Styling
- Dark theme with cyan/blue accents
- Smooth animations (fadeIn, slideUp)
- Responsive design for mobile
- Accessible color contrast

## Usage Examples

### Basic Export
```javascript
// Triggered by clicking export button
exportData();
// Creates file: prompt-library-2024-01-27_10-30-00.json
```

### Import Without Conflicts
```javascript
// Upload JSON file with no conflicting IDs
handleFileImport(event);
// Shows success message
// Data merged with existing library
```

### Import With Conflicts
```javascript
// Upload JSON file with some duplicate IDs
handleFileImport(event);
// Shows merge dialog
// User selects strategy
// Data merged accordingly
```

### View Statistics
```javascript
// Before exporting
showExportStats();
// Displays modal with library stats
```

### Rollback to Backup
```javascript
rollbackToBackup(backupId);
// Restores previous state
```

## Data Validation

### Import Validation Checklist
- ✅ JSON structure valid
- ✅ Version field exists and is compatible
- ✅ exportedAt timestamp is ISO 8601
- ✅ data object exists and contains arrays/objects
- ✅ prompts array exists
- ✅ Each prompt has required fields (id, title, content, ratings)
- ✅ notes object exists
- ✅ All IDs are unique or handled by merge strategy

### Timestamp Format
- **Required**: ISO 8601 format
- **Example**: `2024-01-27T10:30:00.000Z`
- **Validation**: Regex check + Date parsing

## Compatibility

### Version Management
- Current version: `1.0`
- Backward compatible with same version
- Forward compatible check: warns if import version > current version
- Prevents importing incompatible versions

## Storage

### LocalStorage Keys
- `promptLibrary`: All prompts data
- `promptNotes`: Notes associated with prompts
- `promptLibraryBackup`: Latest backup before import

### Storage Quota
- Typical quota: 5-10MB per domain
- Backup system may trigger quota exceeded errors
- Recovery: Delete old prompts/notes to free space

## File Format

### Export Filename Pattern
```
prompt-library-YYYY-MM-DD_HH-MM-SS.json
```

### File Size Estimate
- Average prompt: ~500 bytes
- 100 prompts: ~50KB
- With metadata: ~100KB
- With compression possible (future enhancement)

## Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| Invalid JSON structure | Corrupted file | Re-export from another device |
| Missing version field | Old export format | Update to current version |
| Prompts must be an array | Invalid structure | Use valid export file |
| Found X conflicts | Duplicate IDs exist | Choose merge strategy |
| Failed to create backup | Storage quota exceeded | Delete some prompts |
| Import cancelled by user | User selected Cancel | Retry import or export again |

## Performance Considerations

- **Export**: ~100ms for 100 prompts
- **Import**: ~200ms including validation
- **Merge**: ~50ms for typical conflict resolution
- **Backup**: ~100ms for snapshot creation

## Security Considerations

- **XSS Protection**: HTML escaped in all displays
- **Data Privacy**: All operations local to browser
- **No Server**: Data never transmitted
- **Backup Security**: Stored in localStorage (same as main data)

## Future Enhancements

- [ ] Cloud backup integration
- [ ] Data compression for large libraries
- [ ] Selective prompt export (by filter)
- [ ] Incremental exports
- [ ] Encrypted export option
- [ ] Export history tracking
- [ ] Batch import/merge operations
- [ ] Data transformation on import
- [ ] Duplicate content detection
- [ ] Export format migration tools

## Testing Scenarios

### Scenario 1: Basic Export/Import
1. Add 5 prompts
2. Click Export
3. Download file
4. Clear localStorage (dev tools)
5. Import file
6. Verify all prompts restored

### Scenario 2: Conflict Resolution - Replace
1. Add prompts A, B, C
2. Export file
3. Manually edit exported file to change prompt A
4. Import file, select Replace
5. Verify prompt A is updated

### Scenario 3: Conflict Resolution - Merge
1. Add prompts A, B
2. Export file
3. Add prompts C, D
4. Import file, select Merge
5. Verify all 4 prompts exist with updated ids for A, B

### Scenario 4: Error Recovery
1. Create test data
2. Create backup by starting import
3. Simulate error during import
4. Rollback using backup ID
5. Verify data restored

### Scenario 5: Large Library
1. Add 200+ prompts
2. Export and verify file size
3. Import and check performance
4. Monitor browser memory usage

## API Reference

### Public Functions

```javascript
// Export
exportData()
createExportJson()
calculateExportStats()
showExportStats()

// Import
handleFileImport(event)
validateImportData(data)
checkDuplicateIds(importedPrompts)
processImport(importedData, strategy, backupId)
showMergeConflictDialog(conflict, onResolve)
handleMergeResolution(action)

// Backup
createBackup()
rollbackToBackup(backupId)
```

### Constants

```javascript
EXPORT_VERSION = '1.0'
BACKUP_KEY = 'promptLibraryBackup'
STORAGE_KEY = 'promptLibrary'
NOTES_KEY = 'promptNotes'
```

## Troubleshooting

### Export Button Not Working
- Check browser console for errors
- Verify localStorage has data
- Try refreshing page

### Import File Not Accepted
- Verify file is `.json` format
- Check file is valid JSON
- Try exporting a new file to get correct format

### Merge Dialog Not Appearing
- Check browser developer tools (F12)
- Verify JavaScript is enabled
- Try clearing browser cache

### Data Not Showing After Import
- Check storage quota not exceeded
- Verify file was valid
- Check browser console for errors
- Try importing again with different strategy

### Backup Rollback Failed
- Verify backup ID is correct
- Check localStorage hasn't been cleared
- Try exporting again and reimporting

## License

This export/import system is part of the Prompt Library application.
