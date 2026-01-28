// Test script for metadata tracking system
console.log('=== Testing Metadata Tracking System ===\n');

// Test 1: estimateTokens function
console.log('Test 1: estimateTokens()');
try {
    const text = 'This is a sample prompt for testing token estimation with multiple words';
    const result = estimateTokens(text, false);
    console.log('✓ Text tokens:', result);
    console.log('  Min:', result.min, 'Max:', result.max, 'Confidence:', result.confidence);
    
    const codeResult = estimateTokens('function test() { return true; }', true);
    console.log('✓ Code tokens (1.3x):', codeResult);
} catch (e) {
    console.error('✗ Error:', e.message);
}

// Test 2: trackModel function
console.log('\nTest 2: trackModel()');
try {
    const metadata = trackModel('GPT-4', 'Write a comprehensive guide about machine learning');
    console.log('✓ Metadata created:', metadata);
    console.log('  Model:', metadata.model);
    console.log('  Created:', metadata.createdAt);
    console.log('  Updated:', metadata.updatedAt);
    console.log('  Token estimate:', metadata.tokenEstimate);
} catch (e) {
    console.error('✗ Error:', e.message);
}

// Test 3: trackModel with invalid inputs
console.log('\nTest 3: Validation - Empty model name');
try {
    trackModel('', 'content');
    console.error('✗ Should have thrown error');
} catch (e) {
    console.log('✓ Correctly rejected:', e.message);
}

console.log('\nTest 4: Validation - Model name too long');
try {
    trackModel('a'.repeat(101), 'content');
    console.error('✗ Should have thrown error');
} catch (e) {
    console.log('✓ Correctly rejected:', e.message);
}

// Test 5: updateTimestamps function
console.log('\nTest 5: updateTimestamps()');
try {
    const metadata = trackModel('Claude 3.5 Sonnet', 'Test prompt content');
    // Wait a tiny bit to ensure different timestamp
    setTimeout(() => {
        const updated = updateTimestamps(metadata);
        console.log('✓ Timestamps updated');
        console.log('  Created:', updated.createdAt);
        console.log('  Updated:', updated.updatedAt);
        console.log('  Updated >= Created:', new Date(updated.updatedAt) >= new Date(updated.createdAt));
    }, 10);
} catch (e) {
    console.error('✗ Error:', e.message);
}

// Test 6: ISO 8601 validation
console.log('\nTest 6: ISO 8601 validation');
const validDate = '2026-01-27T12:00:00.000Z';
const invalidDate = '2026-01-27 12:00:00';
console.log('Valid date:', validDate, '→', isValidISO8601(validDate) ? '✓' : '✗');
console.log('Invalid date:', invalidDate, '→', isValidISO8601(invalidDate) ? '✗' : '✓ (correctly rejected)');

// Test 7: Token estimation with different sizes
console.log('\nTest 7: Token confidence levels');
const shortText = 'Short prompt';
const mediumText = 'Lorem ipsum dolor sit amet, '.repeat(100);
const longText = 'Lorem ipsum dolor sit amet, '.repeat(500);

const short = estimateTokens(shortText, false);
const medium = estimateTokens(mediumText, false);
const long = estimateTokens(longText, false);

console.log('Short text:', short.confidence, '(avg tokens:', Math.round((short.min + short.max) / 2), ')');
console.log('Medium text:', medium.confidence, '(avg tokens:', Math.round((medium.min + medium.max) / 2), ')');
console.log('Long text:', long.confidence, '(avg tokens:', Math.round((long.min + long.max) / 2), ')');

console.log('\n=== All Tests Complete ===');
