import 'dotenv/config';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function askQuestion(prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function chat() {
  const userInput = await askQuestion('\nYou: ');
  
  if (userInput.toLowerCase() === 'exit') {
    rl.close();
    return;
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://omnisec-project",
        "X-Title": "OmniSec",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "meta/muse-ember-1.1:free",
        messages: [{ role: "user", content: userInput }]
      })
    });

    const data = await response.json();
    console.log('\nAI:', data.choices[0].message.content);
  } catch (error) {
    console.error('Error:', error);
  }

  chat(); // Loop back for the next message
}

console.log("OmniSec Terminal Initialized. Type 'exit' to quit.");
chat();