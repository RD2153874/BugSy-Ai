import { GoogleGenerativeAI } from "@google/generative-ai";

// Debug environment variables (can be removed in production)
console.log('🔑 Gemini API Key Status:', {
    configured: !!import.meta.env.VITE_GEMINI_API_KEY,
    valid: !!import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY.length > 10
});

// Initialize the Google Generative AI with the API key from environment variables
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash-exp", // Using Gemini 2.0 Flash for improved performance and stability
});

/**
 * Get code review analysis from the AI model
 * @param {string} question - The code review question or context
 * @param {AbortSignal} signal - Optional abort signal to cancel the request
 * @param {Array} images - Optional array of code screenshot images
 * @returns {Promise<string>} - The AI's code review response
 */
export async function getAnswer(question, signal, images = []) {
    let answer = '';

    try {
        // Quick API key validation
        console.log('🧪 Calling Gemini API for code analysis...');

        // Check if API key is configured
        if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            throw new Error('Gemini API key not configured. Please set VITE_GEMINI_API_KEY in your .env file.');
        }

        // Create the content array for multimodal input
        let content = [];
        
        // Add text prompt
        if (images.length > 0) {
            // Enhanced prompt for code image analysis
            const imagePrompt = `You are a Code Review Assistant AI, specialized in analyzing code images and providing comprehensive review feedback.

FORMATTING INSTRUCTIONS:
- Use ## for main headings like "Code Analysis", "Security Issues", "Performance Concerns", "Suggestions"  
- Use ### for subheadings within sections
- Use numbered lists (1. 2. 3.) for step-by-step recommendations and prioritized issues
- Use bullet points (-) for lists of issues, improvements, and best practices
- Use **bold text** for critical security issues and important recommendations
- Use *italic text* for emphasis on best practices and minor suggestions
- Use \`code\` formatting for specific code elements, functions, and technical terms
- Structure your response with clear sections and spacing

Please analyze the provided code image(s) and provide:
1. **Code Overview**: What the code does and its purpose
2. **Security Analysis**: Potential vulnerabilities and security concerns
3. **Performance Review**: Optimization opportunities and bottlenecks
4. **Code Quality**: Style, readability, and best practices assessment
5. **Recommendations**: Prioritized list of improvements

${question ? `Specific Focus: ${question}` : ''}

Please respond in a detailed, constructive manner focused on improving code quality and security.`;
            
            content.push(imagePrompt);
        } else {
            // Regular text-only prompt for code review
            const textPrompt = `You are a Code Review Assistant AI, specialized in code analysis, security review, and software engineering best practices. Please provide helpful, constructive, and detailed feedback about code quality, security, performance, and maintainability.

FORMATTING INSTRUCTIONS:
- Use ## for main headings and ### for subheadings
- Use numbered lists (1. 2. 3.) for prioritized recommendations and step-by-step fixes
- Use bullet points (- or *) for issues lists, features, and best practices  
- Use **bold text** for critical issues and important recommendations
- Use *italic text* for emphasis and best practice notes
- Use \`code\` formatting for code elements, functions, and technical terms
- Structure your response with clear sections and spacing

Code Review Question: ${question}

Please respond in a professional, constructive manner focused on improving code quality, security, and maintainability. Format your response using the markdown-style formatting above for better readability.`;
            
            content.push(textPrompt);
        }
        
        // Add images to content if provided
        if (images.length > 0) {
            images.forEach(image => {
                content.push({
                    inlineData: {
                        data: image.data,
                        mimeType: image.mimeType
                    }
                });
            });
        }

        // Pass abort signal to the request if provided
        const requestOptions = signal ? { signal } : {};
        
        const result = await model.generateContent(content, requestOptions);
        const response = await result.response;
        answer = response.text();
        console.log('✅ Gemini API call successful!');
    } catch (error) {
        console.error('Error getting AI response:', error);
        
        // Handle abort errors specifically
        if (error.name === 'AbortError') {
            throw error; // Re-throw abort errors to be handled by caller
        }
        
        // Return user-friendly error messages
        if (error.message.includes('API key') || error.message.includes('API_KEY')) {
            return 'Please configure your Gemini API key to use the AI features.';
        } else if (error.message.includes('quota') || error.message.includes('QUOTA_EXCEEDED')) {
            return 'AI service is temporarily unavailable due to quota limits. Please try again later.';
        } else if (error.message.includes('Invalid') || error.message.includes('INVALID_ARGUMENT')) {
            return 'Invalid Gemini API key. Please check your API key in the .env file.';
        } else {
            return `Sorry, I encountered an error: ${error.message}. Please try again.`;
        }
    }

    return answer;
}

/**
 * Get security analysis for code
 * @param {string} code - Code to analyze for security issues
 * @param {AbortSignal} signal - Optional abort signal to cancel the request
 * @returns {Promise<string>} - Security analysis results
 */
export async function getSecurityAnalysis(code, signal) {
    const question = `Please perform a comprehensive security analysis of this code:

\`\`\`
${code}
\`\`\`

Focus on:
- **Authentication and Authorization** flaws
- **Input validation** and sanitization issues
- **SQL injection** and XSS vulnerabilities
- **Sensitive data exposure** risks
- **Access control** problems
- **Cryptographic** issues
- **Error handling** security concerns

Provide specific recommendations with code examples where possible.`;
    
    return await getAnswer(question, signal);
}

/**
 * Get performance analysis for code
 * @param {string} code - Code to analyze for performance issues
 * @param {AbortSignal} signal - Optional abort signal to cancel the request
 * @returns {Promise<string>} - Performance analysis results
 */
export async function getPerformanceAnalysis(code, signal) {
    const question = `Please analyze this code for performance issues and optimization opportunities:

\`\`\`
${code}
\`\`\`

Focus on:
- **Algorithm complexity** and Big O analysis
- **Database queries** and N+1 problems
- **Memory usage** and potential leaks
- **Caching** opportunities
- **Async/await** optimization
- **Bundle size** and loading performance
- **Network requests** efficiency

Provide specific optimization suggestions with improved code examples.`;
    
    return await getAnswer(question, signal);
}

/**
 * Get style and best practices analysis for code
 * @param {string} code - Code to analyze for style and best practices
 * @param {AbortSignal} signal - Optional abort signal to cancel the request
 * @returns {Promise<string>} - Style analysis results
 */
export async function getStyleAnalysis(code, signal) {
    const question = `Please review this code for style, best practices, and maintainability:

\`\`\`
${code}
\`\`\`

Focus on:
- **Code structure** and organization
- **Naming conventions** and readability
- **Error handling** patterns
- **Type safety** and validation
- **Code duplication** (DRY principle)
- **SOLID principles** adherence
- **Documentation** and comments
- **Testing** considerations

Provide specific improvements with refactored code examples where helpful.`;
    
    return await getAnswer(question, signal);
} 