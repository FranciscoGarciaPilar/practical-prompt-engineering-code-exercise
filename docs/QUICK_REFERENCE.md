# Metadata Tracking System - Quick Reference

## 🎯 Core Functions

### trackModel(modelName, content)
```javascript
trackModel('GPT-4', 'Your prompt content')
// Returns: { model, createdAt, updatedAt, tokenEstimate }
```

### updateTimestamps(metadata)
```javascript
updateTimestamps(existingMetadata)
// Returns: metadata with updated 'updatedAt' field
```

### estimateTokens(text, isCode)
```javascript
estimateTokens('Your text', false)
// Returns: { min, max, confidence }

estimateTokens('function test() {}', true)
// Returns: { min, max, confidence } with 1.3x multiplier
```

## 📊 Token Calculation

| Formula | Value |
|---------|-------|
| **Min tokens** | 0.75 × word_count × (isCode ? 1.3 : 1) |
| **Max tokens** | 0.25 × char_count × (isCode ? 1.3 : 1) |

## 🎨 Confidence Levels

| Tokens | Confidence | Color |
|--------|-----------|-------|
| < 1000 | high | 🟢 Green |
| 1000-5000 | medium | 🟡 Yellow |
| > 5000 | low | 🔴 Red |

## ✅ Validation Rules

| Field | Rule |
|-------|------|
| Model name | Non-empty, max 100 chars |
| Dates | ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ) |
| updatedAt | Must be >= createdAt |

## 📦 Metadata Schema

```javascript
{
  model: string,                    // AI model name
  createdAt: string,                // ISO 8601 timestamp
  updatedAt: string,                // ISO 8601 timestamp
  tokenEstimate: {
    min: number,                    // Minimum tokens
    max: number,                    // Maximum tokens
    confidence: 'high'|'medium'|'low' // Accuracy level
  }
}
```

## 🎯 Quick Examples

### Create Prompt with Metadata
```javascript
const metadata = trackModel('Claude 3.5 Sonnet', promptContent);
const prompt = { id: Date.now(), title, content, metadata };
```

### Update Existing Prompt
```javascript
prompt.metadata = updateTimestamps(prompt.metadata);
prompt.metadata.tokenEstimate = estimateTokens(newContent, false);
```

### Get Token Estimate Only
```javascript
const { min, max, confidence } = estimateTokens(text, false);
console.log(`Tokens: ${min}-${max} (${confidence} confidence)`);
```

## 🚨 Error Handling

```javascript
try {
  const metadata = trackModel(modelName, content);
} catch (error) {
  console.error(error.message);
  // "Failed to track model: Model name must be a non-empty string"
}
```

## 🎨 CSS Classes

| Class | Purpose |
|-------|---------|
| `.metadata-container` | Main container |
| `.metadata-row` | Individual row |
| `.metadata-label` | Label (cyan) |
| `.metadata-value` | Value text |
| `.model-name` | Model name (amber) |
| `.confidence-badge` | Badge background |
| `.confidence-high` | Green styling |
| `.confidence-medium` | Yellow styling |
| `.confidence-low` | Red styling |

## 📝 Common Patterns

### Filter by Model
```javascript
const gpt4Prompts = prompts.filter(p => 
  p.metadata?.model === 'GPT-4'
);
```

### Sort by Date
```javascript
prompts.sort((a, b) => {
  const aDate = new Date(a.metadata.createdAt);
  const bDate = new Date(b.metadata.createdAt);
  return bDate - aDate; // Newest first
});
```

### Calculate Total Tokens
```javascript
const total = prompts.reduce((sum, p) => 
  sum + (p.metadata?.tokenEstimate.min || 0), 0
);
```

## 🔧 Helper Functions

| Function | Purpose |
|----------|---------|
| `isValidISO8601(date)` | Validate ISO date format |
| `formatTimestamp(iso)` | Convert to readable format |
| `createMetadataHtml(metadata)` | Generate HTML display |

## 💡 Pro Tips

1. **Always wrap in try/catch** - Validation errors are descriptive
2. **Use isCode=true for code prompts** - Gets 1.3x token multiplier
3. **Check confidence levels** - Plan buffer for medium/low confidence
4. **Sort by metadata.createdAt** - More reliable than id
5. **Keep model names consistent** - Easier filtering/statistics

## 🧪 Test Checklist

- [ ] Create prompt with metadata
- [ ] View metadata in prompt card
- [ ] Check color-coded confidence
- [ ] Verify timestamps format correctly
- [ ] Test validation (empty model, long name)
- [ ] Confirm sorting (newest first)
- [ ] Test token estimation accuracy

## 📚 Documentation Files

- `METADATA_SYSTEM.md` - Full API docs
- `USAGE_EXAMPLES.md` - Code examples
- `demo.html` - Interactive demo
- `test-metadata.js` - Test suite

---

**Version:** 1.0.0  
**Updated:** January 27, 2026  
**License:** Training Exercise
