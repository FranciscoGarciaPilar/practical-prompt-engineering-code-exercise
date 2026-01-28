# Metadata Tracking System Documentation

## Overview
A comprehensive metadata tracking system for the Prompt Journal web application that tracks model information, timestamps, and token estimates for each prompt in the library.

## Features

### 1. Model Tracking
- Tracks which AI model was used for each prompt
- Validates model names (non-empty, max 100 characters)
- Displays model name prominently in prompt cards

### 2. Timestamp Management
- Auto-generates ISO 8601 timestamps on creation
- Tracks both `createdAt` and `updatedAt` timestamps
- Validates that `updatedAt >= createdAt`
- Displays timestamps in human-readable format

### 3. Token Estimation
- Estimates token count from prompt content
- Calculates min/max token range:
  - **Min**: 0.75 × word_count
  - **Max**: 0.25 × character_count
- Code multiplier: 1.3× for code content
- Confidence levels:
  - **High** (green): < 1000 tokens
  - **Medium** (yellow): 1000-5000 tokens
  - **Low** (red): > 5000 tokens

### 4. Automatic Sorting
- Prompts are sorted by creation date (newest first)
- Uses metadata.createdAt for accurate sorting

## API Functions

### `trackModel(modelName, content)`
Creates a metadata object for a new prompt.

**Parameters:**
- `modelName` (string): Name of the AI model (required, max 100 chars)
- `content` (string): The prompt content (required)

**Returns:**
```javascript
{
  model: string,
  createdAt: string,      // ISO 8601
  updatedAt: string,      // ISO 8601
  tokenEstimate: {
    min: number,
    max: number,
    confidence: 'high' | 'medium' | 'low'
  }
}
```

**Example:**
```javascript
const metadata = trackModel('GPT-4', 'Write a comprehensive guide...');
// Returns:
// {
//   model: 'GPT-4',
//   createdAt: '2026-01-27T12:00:00.000Z',
//   updatedAt: '2026-01-27T12:00:00.000Z',
//   tokenEstimate: { min: 4, max: 9, confidence: 'high' }
// }
```

### `updateTimestamps(metadata)`
Updates the `updatedAt` timestamp in a metadata object.

**Parameters:**
- `metadata` (object): Existing metadata object (required)

**Returns:**
- Updated metadata object with new `updatedAt` timestamp

**Example:**
```javascript
const updated = updateTimestamps(existingMetadata);
// Returns metadata with updated timestamp
```

### `estimateTokens(text, isCode)`
Estimates token count from text content.

**Parameters:**
- `text` (string): Text to estimate tokens for (required)
- `isCode` (boolean): Whether content is code (applies 1.3× multiplier)

**Returns:**
```javascript
{
  min: number,
  max: number,
  confidence: 'high' | 'medium' | 'low'
}
```

**Example:**
```javascript
const estimate = estimateTokens('Hello world', false);
// Returns: { min: 2, max: 3, confidence: 'high' }

const codeEstimate = estimateTokens('function test() {}', true);
// Returns with 1.3x multiplier applied
```

### Helper Functions

#### `isValidISO8601(dateString)`
Validates ISO 8601 date format.

#### `formatTimestamp(isoString)`
Formats ISO 8601 timestamp to human-readable format.

## Validation Rules

### Model Name
- Must be a non-empty string
- Maximum 100 characters
- Throws error if invalid

### Dates
- Must be valid ISO 8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`
- `updatedAt` must be >= `createdAt`
- Auto-generated using `new Date().toISOString()`

### Content
- Must be a string
- Used for token estimation

## Error Handling

All functions include try/catch error handling with descriptive messages:

```javascript
try {
  const metadata = trackModel('', 'content');
} catch (error) {
  console.error(error.message);
  // "Failed to track model: Model name must be a non-empty string"
}
```

## Visual Display

### Metadata Card Component
Each prompt card displays metadata with:

1. **Model Name** - Highlighted in amber color
2. **Created Date** - Human-readable format (e.g., "Jan 27, 2026, 12:00 PM")
3. **Updated Date** - Only shown if different from created date
4. **Token Estimate** - Range with color-coded confidence badge

### Color Coding
- **High Confidence**: Green background/border (#4caf50)
- **Medium Confidence**: Yellow background/border (#ffc107)
- **Low Confidence**: Red background/border (#f44336)

### CSS Classes
- `.metadata-container` - Main container
- `.metadata-row` - Individual metadata row
- `.metadata-label` - Label text (cyan)
- `.metadata-value` - Value text
- `.model-name` - Model name styling (amber)
- `.token-estimate` - Token estimate container
- `.confidence-badge` - Confidence level badge
- `.confidence-high/medium/low` - Color variants

## Usage Example

### Creating a New Prompt with Metadata
```javascript
// In the form submission handler
const title = 'My Prompt';
const modelName = 'GPT-4';
const content = 'Write a detailed explanation...';

try {
  const metadata = trackModel(modelName, content);
  const newPrompt = {
    id: Date.now(),
    title,
    content,
    metadata,
    // ... other fields
  };
  
  saveToLocalStorage(newPrompt);
} catch (error) {
  alert(`Error: ${error.message}`);
}
```

### Updating Metadata
```javascript
// When editing a prompt
const prompt = getPromptById(id);
prompt.metadata = updateTimestamps(prompt.metadata);
saveToLocalStorage(prompt);
```

## Testing

Run tests using the test file:
```bash
# Open index.html in browser
# Open browser console
# Run: 
# Include test-metadata.js in your page or run tests manually
```

Test coverage includes:
- ✓ Token estimation (text and code)
- ✓ Metadata creation
- ✓ Input validation
- ✓ Timestamp updates
- ✓ ISO 8601 validation
- ✓ Confidence level calculation

## Browser Compatibility

Works in all modern browsers supporting:
- ES6 JavaScript
- LocalStorage API
- Date API with ISO 8601

No external dependencies required - pure JavaScript implementation.

## Storage Schema

Prompts are stored in localStorage with the following structure:
```javascript
{
  id: number,
  title: string,
  content: string,
  metadata: {
    model: string,
    createdAt: string,
    updatedAt: string,
    tokenEstimate: {
      min: number,
      max: number,
      confidence: string
    }
  },
  ratings: [],
  averageRating: number,
  totalRatings: number,
  createdAt: string
}
```

## Future Enhancements

Potential improvements:
- Edit metadata for existing prompts
- Filter prompts by model name
- Statistics dashboard (total tokens, most used model, etc.)
- Export metadata to JSON/CSV
- More accurate token counting (integrate with tokenizer libraries)
- Support for multiple models per prompt
