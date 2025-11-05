from transformers import AutoModelForCausalLM, AutoTokenizer
import torch
import json

# Load model and tokenizer
model_name = "microsoft/DialoGPT-medium"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

# Ensure pad token is defined and consistent to avoid attention mask issues
if tokenizer.pad_token_id is None:
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.pad_token_id = tokenizer.eos_token_id
model.config.pad_token_id = tokenizer.pad_token_id
def get_chat_response(history, new_message, legal_tone=False):
    recent_history = history[-10:] if len(history) >= 10 else history
    conversation_text = "".join(
        f"{entry['content']}{tokenizer.eos_token}" for entry in recent_history
    ) + f"{new_message}{tokenizer.eos_token}"

    enc = tokenizer(
        conversation_text, return_tensors="pt", padding=False, add_special_tokens=True
    )
    input_ids = enc["input_ids"]
    attention_mask = enc.get("attention_mask", torch.ones_like(input_ids))

    outputs = model.generate(
        input_ids=input_ids,
        attention_mask=attention_mask,
        max_new_tokens=60,
        eos_token_id=tokenizer.eos_token_id,
        pad_token_id=tokenizer.pad_token_id,
        temperature=0.8,
        top_k=40,
        top_p=0.92,
        do_sample=True,
        repetition_penalty=1.12,
        no_repeat_ngram_size=3
    )
    gen_tokens = outputs[0, input_ids.shape[1]:]
    raw = tokenizer.decode(gen_tokens, skip_special_tokens=True)

    def clean_reply(text):
        line = next((ln for ln in text.splitlines() if ln.strip()), "").strip()
        start_tags = ["User:", "Bot:", "Assistant:", "analogousUser:", "analogousBot:", "analogousUser", "analogousBot"]
        while any(line.startswith(tag) for tag in start_tags):
            for tag in start_tags:
                if line.startswith(tag):
                    line = line[len(tag):].strip()
        for token in ("analogousUser", "analogousBot"):
            line = line.replace(token + ":", "").replace(token, "").strip()
        return line or "I'm here. Could you rephrase or provide more detail?"

    reply_text = clean_reply(raw)
    if not reply_text or all(c in ".,;:!?…-" for c in reply_text):
        reply_text = "I didn't catch that. Could you rephrase your question?"

    if legal_tone:
        reply_text = f"[Legal tone] {reply_text}"

    return reply_text

