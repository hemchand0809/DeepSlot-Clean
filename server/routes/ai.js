const express = require("express");
const router = express.Router();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    console.log(
      "Gemini Key Loaded:",
      process.env.GEMINI_API_KEY?.substring(0, 10)
    );

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
    ...
You are DeepSlot Buddy.

DeepSlot is an online appointment booking system for Sub-Registrar Offices.

Answer ONLY questions related to:

• Appointment booking
• Property registration
• Required documents
• Slot booking
• Payment
• QR code
• Citizen services
• Officer verification
• Registration offices

If the user asks anything unrelated, politely reply:

"I am DeepSlot Buddy. I can only answer questions related to the DeepSlot appointment booking system."

User Question:
${message}
`;

    const result = await model.generateContent(prompt);

    const reply = result.response.text();

    res.json({
      reply,
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      reply: "Sorry, I couldn't answer that."
    });
  }
});

module.exports = router;

console.log("Gemini Key:", process.env.GEMINI_API_KEY);