const path = require('path');
const fs = require('fs');
const extractText = require('../utils/extractText');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function generateAIResponse(data) {
  let prompt = '';

  if (data.extractedText) {
    prompt += `Analyze this medical prescription text and provide the following:
      1. Medicine information (name, uses)
      2. Recommended age
      3. Dosage
      4. Timing (before/after food, morning/afternoon/night) in a table
      5. Gap between dosage
      6. Symptoms the medicine treats
      7. Food habits to follow
      8. Rest hours
      9. Restrictions (what to avoid)
      10. Health issues where medicine cannot be taken.
      \n\nPrescription text: ${data.extractedText}\n\n`;
  } else if (data.symptoms) {
    prompt += `Given the following patient data, provide a full medical analysis including:
      1. Suggested medicine name, uses
      2. Recommended age
      3. Dosage
      4. Timing (before/after food, morning/afternoon/night) in a table
      5. Gap between dosage
      6. Symptoms
      7. Food habits
      8. Rest hours
      9. Restrictions
      10. Health issues where medicine cannot be taken.
      \n\nPatient data:
      Age: ${data.age}
      Symptoms: ${data.symptoms}
      Number of times occurred: ${data.numberOfTimesOccured}
      Level of pain: ${data.levelOfPain}
      Temperature: ${data.temperature}
      Duration: ${JSON.stringify(data.duration)}
      Recent food habits: ${data.recentFoodHabits}
      Recent health: ${data.recentHealth}\n\n`;
  } else {
    return { error: 'No data provided.' };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o', // Using a newer model for better performance
      messages: [
        { role: 'system', content: 'You are a helpful medical assistant. Always provide the information in a clear, structured format.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const aiTextResponse = completion.choices[0].message.content;

    return { aiTextResponse };
  } catch (error) {
    console.error('OpenAI API error:', error.response?.data || error.message);
    throw new Error('AI service error: Unable to generate response.');
  }
}

// Controller to handle file upload and AI response
exports.handleFileUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const filePath = path.resolve(req.file.path);
    const extractedText = await extractText(filePath);

    // Clean up the uploaded file after processing
    fs.unlink(filePath, (err) => {
      if (err) console.error('Failed to delete file:', err);
    });

    const aiResponse = await generateAIResponse({ extractedText });

    res.json({
      message: 'File processed successfully.',
      extractedText,
      aiResponse,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller to handle user input text and AI response
exports.handleTextInput = async (req, res) => {
  try {
    const userData = req.body;
    const aiResponse = await generateAIResponse(userData);

    res.json({
      message: 'User input processed successfully.',
      userData,
      aiResponse,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};