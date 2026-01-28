# Metadata Tracking System - Usage Examples

## Quick Start

### Basic Usage - Creating a Prompt with Metadata

```javascript
// 1. User fills out the form with:
// - Title: "Marketing Email Generator"
// - Model: "GPT-4"
// - Content: "Write a professional marketing email for a new product launch..."

// 2. Form submission handler
const title = promptTitleInput.value.trim();
const modelName = modelNameInput.value.trim();
const content = promptContentInput.value.trim();

try {
    // Create metadata automatically
    const metadata = trackModel(modelName, content);
    
    // Create prompt object
    const newPrompt = {
        id: Date.now(),
        title,
        content,
        metadata,  // Metadata attached here
        ratings: [],
        averageRating: 0,
        totalRatings: 0
    };
    
    // Save to localStorage
    savePrompt(newPrompt);
    
} catch (error) {
    alert(`Error: ${error.message}`);
}
```

### Expected Metadata Output

```javascript
{
  model: "GPT-4",
  createdAt: "2026-01-27T15:30:45.123Z",
  updatedAt: "2026-01-27T15:30:45.123Z",
  tokenEstimate: {
    min: 12,
    max: 18,
    confidence: "high"
  }
}
```

## Advanced Examples

### Example 1: Different Token Confidence Levels

```javascript
// High confidence (< 1000 tokens)
const shortPrompt = "Summarize this article in 3 points.";
const metadata1 = trackModel("GPT-4", shortPrompt);
console.log(metadata1.tokenEstimate);
// { min: 5, max: 10, confidence: "high" }

// Medium confidence (1000-5000 tokens)
const mediumPrompt = "Write a 1500-word blog post about...".repeat(50);
const metadata2 = trackModel("Claude 3.5 Sonnet", mediumPrompt);
console.log(metadata2.tokenEstimate);
// { min: 2250, max: 2500, confidence: "medium" }

// Low confidence (> 5000 tokens)
const longPrompt = "Create a comprehensive guide...".repeat(500);
const metadata3 = trackModel("GPT-4", longPrompt);
console.log(metadata3.tokenEstimate);
// { min: 7500, max: 8000, confidence: "low" }
```

### Example 2: Updating Metadata When Editing

```javascript
// When user edits an existing prompt
function editPrompt(promptId, newContent) {
    const prompts = getPrompts();
    const prompt = prompts.find(p => p.id === promptId);
    
    if (prompt && prompt.metadata) {
        // Update content
        prompt.content = newContent;
        
        // Update metadata timestamps
        prompt.metadata = updateTimestamps(prompt.metadata);
        
        // Recalculate token estimate
        prompt.metadata.tokenEstimate = estimateTokens(newContent, false);
        
        // Save
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    }
}
```

### Example 3: Code vs Text Token Estimation

```javascript
// Regular text (no multiplier)
const textPrompt = "Explain quantum computing in simple terms.";
const textMetadata = trackModel("GPT-4", textPrompt);
console.log(textMetadata.tokenEstimate);
// { min: 5, max: 11, confidence: "high" }

// Code content (1.3x multiplier)
const codePrompt = `
function calculateFibonacci(n) {
    if (n <= 1) return n;
    return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);
}
`;
const codeEstimate = estimateTokens(codePrompt, true);
console.log(codeEstimate);
// { min: 26, max: 43, confidence: "high" }
// Note: Both min and max are multiplied by 1.3
```

### Example 4: Filtering Prompts by Model

```javascript
// Get all prompts for a specific model
function getPromptsByModel(modelName) {
    const prompts = getPrompts();
    return prompts.filter(p => 
        p.metadata && 
        p.metadata.model.toLowerCase() === modelName.toLowerCase()
    );
}

// Usage
const gpt4Prompts = getPromptsByModel("GPT-4");
const claudePrompts = getPromptsByModel("Claude 3.5 Sonnet");

console.log(`GPT-4 prompts: ${gpt4Prompts.length}`);
console.log(`Claude prompts: ${claudePrompts.length}`);
```

### Example 5: Statistics Dashboard

```javascript
// Calculate total tokens across all prompts
function calculateTotalTokens() {
    const prompts = getPrompts();
    let totalMin = 0;
    let totalMax = 0;
    
    prompts.forEach(prompt => {
        if (prompt.metadata && prompt.metadata.tokenEstimate) {
            totalMin += prompt.metadata.tokenEstimate.min;
            totalMax += prompt.metadata.tokenEstimate.max;
        }
    });
    
    return {
        min: totalMin,
        max: totalMax,
        average: Math.round((totalMin + totalMax) / 2)
    };
}

// Get most used model
function getMostUsedModel() {
    const prompts = getPrompts();
    const modelCounts = {};
    
    prompts.forEach(prompt => {
        if (prompt.metadata && prompt.metadata.model) {
            const model = prompt.metadata.model;
            modelCounts[model] = (modelCounts[model] || 0) + 1;
        }
    });
    
    return Object.entries(modelCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([model, count]) => ({ model, count }));
}

// Usage
const stats = calculateTotalTokens();
console.log(`Total tokens: ${stats.min} - ${stats.max}`);

const topModels = getMostUsedModel();
console.log('Most used models:', topModels);
// [{ model: "GPT-4", count: 15 }, { model: "Claude 3.5 Sonnet", count: 8 }]
```

### Example 6: Exporting Metadata

```javascript
// Export all prompts with metadata to JSON
function exportPromptsWithMetadata() {
    const prompts = getPrompts();
    const exportData = prompts.map(prompt => ({
        title: prompt.title,
        model: prompt.metadata?.model || 'Unknown',
        createdAt: prompt.metadata?.createdAt || prompt.createdAt,
        tokenEstimate: prompt.metadata?.tokenEstimate || null,
        contentPreview: prompt.content.substring(0, 100) + '...'
    }));
    
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompts-metadata-${Date.now()}.json`;
    a.click();
}
```

### Example 7: Validation Examples

```javascript
// ✓ Valid model names
trackModel("GPT-4", content);
trackModel("Claude 3.5 Sonnet", content);
trackModel("Llama 2 70B", content);
trackModel("Gemini Pro", content);

// ✗ Invalid model names (will throw errors)
try {
    trackModel("", content);  // Empty
} catch (e) {
    console.error(e.message);
    // "Failed to track model: Model name must be a non-empty string"
}

try {
    trackModel("a".repeat(101), content);  // Too long
} catch (e) {
    console.error(e.message);
    // "Failed to track model: Model name must not exceed 100 characters"
}

try {
    trackModel(123, content);  // Not a string
} catch (e) {
    console.error(e.message);
    // "Failed to track model: Model name must be a non-empty string"
}
```

### Example 8: Time-based Queries

```javascript
// Get prompts created in the last 7 days
function getRecentPrompts(days = 7) {
    const prompts = getPrompts();
    const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
    
    return prompts.filter(prompt => {
        if (prompt.metadata && prompt.metadata.createdAt) {
            const created = new Date(prompt.metadata.createdAt).getTime();
            return created >= cutoff;
        }
        return false;
    });
}

// Get prompts updated today
function getUpdatedToday() {
    const prompts = getPrompts();
    const today = new Date().toISOString().split('T')[0];
    
    return prompts.filter(prompt => {
        if (prompt.metadata && prompt.metadata.updatedAt) {
            const updated = prompt.metadata.updatedAt.split('T')[0];
            return updated === today;
        }
        return false;
    });
}
```

## Visual Display Examples

### Prompt Card with Metadata

The metadata is automatically displayed in each prompt card:

```html
<div class="prompt-card">
    <h3 class="prompt-title">Marketing Email Generator</h3>
    
    <!-- Metadata Display -->
    <div class="metadata-container">
        <div class="metadata-row">
            <span class="metadata-label">Model:</span>
            <span class="metadata-value model-name">GPT-4</span>
        </div>
        <div class="metadata-row">
            <span class="metadata-label">Created:</span>
            <span class="metadata-value">Jan 27, 2026, 03:30 PM</span>
        </div>
        <div class="metadata-row">
            <span class="metadata-label">Tokens:</span>
            <span class="metadata-value token-estimate">
                <span class="token-range">12 - 18</span>
                <span class="confidence-badge confidence-high">high</span>
            </span>
        </div>
    </div>
    
    <!-- Rest of the card... -->
</div>
```

## Testing Checklist

✅ **Function Tests**
- [ ] `trackModel()` creates valid metadata
- [ ] `estimateTokens()` calculates correct ranges
- [ ] `updateTimestamps()` updates correctly
- [ ] Validation rejects invalid inputs

✅ **Integration Tests**
- [ ] Metadata saves to localStorage
- [ ] Prompts sort by creation date
- [ ] Metadata displays in UI
- [ ] Color-coding works (green/yellow/red)

✅ **Edge Cases**
- [ ] Empty content
- [ ] Very long content
- [ ] Special characters in model name
- [ ] Missing metadata (backward compatibility)

## Common Issues & Solutions

### Issue: Metadata not displaying
**Solution:** Check if prompt has metadata field. Add backward compatibility:
```javascript
const metadataHtml = prompt.metadata 
    ? createMetadataHtml(prompt.metadata)
    : '<div class="metadata-missing">No metadata available</div>';
```

### Issue: Token estimates seem incorrect
**Solution:** Remember this is an estimation. For precise counts, integrate a tokenizer library.

### Issue: Dates not sorting correctly
**Solution:** Ensure using ISO 8601 format for proper string comparison.

## Next Steps

1. **Open index.html** in your browser
2. **Create a prompt** with model name and content
3. **View the metadata** displayed in the prompt card
4. **Test the demo.html** file for interactive examples
5. **Check browser console** for any errors

Enjoy your metadata tracking system! 🎉
