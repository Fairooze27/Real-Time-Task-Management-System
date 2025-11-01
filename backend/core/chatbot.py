from transformers import AutoModelForCausalLM, AutoTokenizer
import torch
import json

# Load model and tokenizer
model_name = "microsoft/DialoGPT-medium"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

# Keep chat history across messages
def get_chat_response(history, new_message):
    # Combine the last few messages for context
    recent_history = history[-10:] if len(history) >= 10 else history
    conversation_text = ""
    for entry in recent_history:
        role = "User" if entry['role'] == 'user' else "Bot"
        conversation_text += f"{role}: {entry['content']}\n"
    conversation_text += f"User: {new_message}\nBot:"

    # Encode the input and generate a reply
    inputs = tokenizer.encode(conversation_text, return_tensors="pt")
    outputs = model.generate(
        inputs,
        max_length=inputs.shape[1] + 60,
        pad_token_id=tokenizer.eos_token_id,
        temperature=0.7,
        top_k=50,
        top_p=0.9,
        do_sample=True
    )

    reply_text = tokenizer.decode(outputs[:, inputs.shape[1]:][0], skip_special_tokens=True)

    # Optional: Apply legal/policy tone
    if "law" in new_message.lower() or "policy" in new_message.lower():
        reply_text = f"You are a legal advisor on policy and law. Respond concisely.\n{reply_text}"

    return reply_text
