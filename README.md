 # Practical Prompt Engineering - Prompt Library

A web application to save and manage your favorite prompts with advanced metadata tracking.

## 🆕 New Feature: Metadata Tracking System

The Prompt Library now includes a comprehensive metadata tracking system that automatically tracks:
- **Model Information**: Which AI model is used for each prompt
- **Timestamps**: Creation and update times in ISO 8601 format
- **Token Estimation**: Automatic token count estimation with confidence levels
- **Smart Sorting**: Prompts sorted by creation date (newest first)

### Quick Overview

Each prompt now tracks:
```javascript
{
  model: "GPT-4",
  createdAt: "2026-01-27T15:30:45.123Z",
  updatedAt: "2026-01-27T15:30:45.123Z",
  tokenEstimate: {
    min: 12,
    max: 18,
    confidence: "high"  // green, yellow, or red
  }
}
```

### Key Features

✅ **Automatic Token Estimation**
- Calculates min/max token range from content
- Color-coded confidence levels (high/medium/low)
- Code multiplier support (1.3x for code content)

✅ **Robust Validation**
- Model name: non-empty, max 100 characters
- Dates: ISO 8601 format with validation
- Error handling with descriptive messages

✅ **Beautiful UI**
- Clean metadata display in each prompt card
- Human-readable timestamps
- Color-coded confidence badges

✅ **Pure JavaScript**
- No external dependencies
- Works in all modern browsers
- LocalStorage integration

## 📚 Documentation

- **[METADATA_SYSTEM.md](METADATA_SYSTEM.md)** - Complete API documentation
- **[USAGE_EXAMPLES.md](USAGE_EXAMPLES.md)** - Code examples and patterns
- **[demo.html](demo.html)** - Interactive demo of all features
- **[test-metadata.js](test-metadata.js)** - Test suite

## 🚀 Getting Started

1. Open `index.html` in your browser
2. Fill out the form with:
   - Prompt title
   - Model name (e.g., "GPT-4", "Claude 3.5 Sonnet")
   - Prompt content
3. Click "Save Prompt"
4. View your prompt with automatic metadata tracking!

## 📊 API Functions

### `trackModel(modelName, content)`
Creates metadata for a new prompt with automatic timestamp and token estimation.

### `updateTimestamps(metadata)`
Updates the `updatedAt` timestamp while validating against `createdAt`.

### `estimateTokens(text, isCode)`
Estimates token count with confidence levels:
- **High** (green): < 1000 tokens
- **Medium** (yellow): 1000-5000 tokens  
- **Low** (red): > 5000 tokens

See [METADATA_SYSTEM.md](METADATA_SYSTEM.md) for complete API documentation.

## 🎨 Visual Features

The metadata is displayed beautifully in each prompt card:
- Model name highlighted in amber
- Human-readable timestamps
- Token range with color-coded confidence badge
- Automatic sorting by creation date

## 🧪 Testing

Run the test suite:
```bash
# Open demo.html in your browser
# Click the test buttons to verify functionality
```

Or check the console after including test-metadata.js.

## 📝 Example Usage

```javascript
// Create metadata for a new prompt
const metadata = trackModel('GPT-4', 'Write a marketing email...');
console.log(metadata);
// {
//   model: 'GPT-4',
//   createdAt: '2026-01-27T15:30:45.123Z',
//   updatedAt: '2026-01-27T15:30:45.123Z',
//   tokenEstimate: { min: 4, max: 7, confidence: 'high' }
// }

// Update timestamps when editing
const updated = updateTimestamps(metadata);
console.log(updated.updatedAt); // New timestamp

// Estimate tokens
const estimate = estimateTokens('Your prompt text here', false);
console.log(estimate);
// { min: 3, max: 5, confidence: 'high' }
```

## 🏗️ Project Structure

```
├── index.html              # Main application
├── script.js               # Core logic + metadata system
├── style.css              # Styling with metadata display
├── demo.html              # Interactive demo
├── test-metadata.js       # Test suite
├── METADATA_SYSTEM.md     # API documentation
├── USAGE_EXAMPLES.md      # Code examples
└── README.md              # This file
```

## 🎯 Features

- ✅ Save and manage prompts
- ✅ Star rating system
- ✅ Notes and annotations
- ✅ **NEW: Metadata tracking**
- ✅ **NEW: Token estimation**
- ✅ **NEW: Smart sorting**
- ✅ LocalStorage persistence
- ✅ Responsive design
- ✅ Pure JavaScript (no dependencies)

## 🌟 What's New in Metadata System

1. **Model Tracking**: Know which AI model each prompt is for
2. **Token Estimation**: Get approximate token counts before using prompts
3. **Timestamp Management**: Track creation and update times precisely
4. **Confidence Levels**: Color-coded indicators for token estimate reliability
5. **Smart Sorting**: Newest prompts appear first automatically
6. **Validation**: Robust error handling prevents invalid data

## 💡 Tips

- Model names are limited to 100 characters
- Token estimates are approximate (use for planning, not precise counts)
- Green confidence = high accuracy, Red = lower accuracy
- Prompts automatically sort by creation date
- All timestamps use ISO 8601 format for reliability

## 🔧 Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript
- LocalStorage API
- CSS Grid and Flexbox

## 📄 License

This is a training exercise for practical prompt engineering.
