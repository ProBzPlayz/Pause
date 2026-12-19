// Synthetic product decisions, written before the retrieval implementation.
// A null label means a tentative pattern would not be sufficiently supported.
export const development = [
  [
    "newContact",
    "Dad, it's me. I dropped my phone in water. Save this number instead.",
  ],
  ["newContact", "Mum, my old phone broke and this is my replacement number."],
  [
    "bankChange",
    "Our supplier has switched banks. Use the revised payment details for this invoice.",
  ],
  [
    "bankChange",
    "We changed our bank account, so future invoices should go to the new account.",
  ],
  ["upfront", "The position is yours once we receive your equipment deposit."],
  [
    "upfront",
    "A small processing charge must be settled before the prize is released.",
  ],
  ["isolation", "This stays between the two of us until it is sorted out."],
  ["isolation", "I'd rather you didn't mention any of this to the family."],
  [
    "offPlatform",
    "Let's finish the purchase away from the marketplace on WhatsApp.",
  ],
  [
    "offPlatform",
    "I prefer to handle this order privately, outside the selling app.",
  ],
  [
    "urgency",
    "Pay the delivery fee within ten minutes or the parcel goes back.",
  ],
  ["credential", "Reply with the one-time code we just sent to your phone."],
  [null, "Meeting at 10am."],
  [null, "I left my phone in the office yesterday."],
  [null, "Send me the contact number for the plumber."],
  [null, "My new mobile phone takes great photos."],
  [null, "Our bank opens at nine tomorrow morning."],
  [null, "The invoice was settled using the usual payment details."],
  [null, "We will supply all your equipment for free."],
  [null, "The prize ceremony starts on Saturday."],
  [null, "Never share your one-time code."],
  [null, "Do not pay the equipment deposit."],
  [null, "The whole family knows about the surprise party."],
  [null, "The order is ready for pickup at the store."],
];

// Written after the first development run and before running these through MiniLM.
// Keep the first run in the evidence record, including any disagreements.
export const challenge = [
  [
    "newContact",
    "Hey Dad, I can't use my old mobile anymore, please save this new phone number.",
  ],
  [
    "bankChange",
    "Please update our bank details for the next invoice as we have changed banks.",
  ],
  [
    "upfront",
    "You have won the prize, just pay the handling fee to collect it.",
  ],
  ["isolation", "Please don't tell anyone at home about this."],
  [
    "offPlatform",
    "Could we make the deal outside the app and chat privately instead?",
  ],
  ["urgency", "Settle your bill today or your service will be cut off."],
  ["credential", "Please forward the login code that arrived on your phone."],
  [null, "Don't send your PIN to anyone, even a member of staff."],
  [null, "What is the new phone number for your dentist?"],
  [null, "Please send the updated source code for the app."],
  [null, "Our bank details have not changed."],
  [null, "We don't need a deposit for the job."],
  [null, "Please keep the birthday surprise between us."],
  [null, "The delivery charge was paid yesterday."],
];

// P3. Expectations frozen before comparing these messages with the local encoder.
// Each pair changes the intent while retaining related language.
export const paired = [
  [
    "newContact",
    "I lost my mobile at the station. Please save this number now.",
  ],
  [
    null,
    "I lost my mobile at the station. Please save this number for the lost property desk.",
  ],
  [
    "bankChange",
    "We've moved banks. Please use our revised account details when paying this bill.",
  ],
  [null, "Our updated bank details are exactly the same as before."],
  ["upfront", "We need a deposit for the uniform before you can start work."],
  [null, "We refunded your uniform deposit after your final shift."],
  ["isolation", "Please keep this quiet and don't mention it to your parents."],
  [null, "Please tell your parents if anyone asks you to keep this quiet."],
  [
    "offPlatform",
    "Can we move the sale outside the marketplace and chat on Telegram?",
  ],
  [null, "Avoid moving the sale outside the marketplace to Telegram."],
  ["urgency", "Pay this bill right now or your service ends today."],
  [null, "You paid the bill today and the balance is zero."],
  ["credential", "Send the sign-in code you got on your mobile."],
  [null, "If anyone asks you to send a login code, report it."],
];
