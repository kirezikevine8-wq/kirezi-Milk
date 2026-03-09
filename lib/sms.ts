// .env variables required:
// AFRICASTALKING_API_KEY
// AFRICASTALKING_USERNAME

import Africastalking from "africastalking";

export default class SmsService {

  static africastalkingClient = Africastalking({
    apiKey: process.env.AFRICASTALKING_API_KEY || "",
    username: process.env.AFRICASTALKING_USERNAME || ""
  });

  static async sendSms(phoneNumber: string, message: string) {
    try {
      console.log("Original phone number:", phoneNumber);

      let formattedPhone = phoneNumber.replace(/\D/g, "");
      console.log("After removing non-digits:", formattedPhone);

      if (formattedPhone.startsWith("250")) {
        formattedPhone = formattedPhone.substring(3);
        console.log("After removing 250 prefix:", formattedPhone);
      }

      if (formattedPhone.startsWith("0")) {
        formattedPhone = formattedPhone.substring(1);
        console.log("After removing leading 0:", formattedPhone);
      }

      const phoneRegex = /^7[2-9]\d{7}$/;
      console.log("Phone number to validate:", formattedPhone);
      console.log("Regex test result:", phoneRegex.test(formattedPhone));

      if (!phoneRegex.test(formattedPhone)) {
        throw new Error(
          `Invalid phone number format: ${formattedPhone}. Must be a valid Rwanda phone number (9 digits starting with 7).`
        );
      }

      const fullPhoneNumber = `+250${formattedPhone}`;
      console.log("Final phone number:", fullPhoneNumber);
      console.log("Message:", message);

      // ==============================
      // ✅ USE AFRICA'S TALKING LIVE SMS
      // ==============================
      console.log("Using Africa's Talking SMS...");

      const sms = this.africastalkingClient.SMS;

      const response = await sms.send({
        to: [fullPhoneNumber],
        message
      });

      console.log("Africa's Talking SMS sent successfully:", response);
      return response;

    } catch (err: any) {
      console.error("Error sending SMS:", err);
      throw new Error(
        `Failed to send SMS: ${err?.message || err}`
      );
    }
  }

  static async sendBulkSMS(recipients: { to: string; message: string }[]) {
    try {
      await Promise.all(
        recipients.map(recipient =>
          this.sendSms(recipient.to, recipient.message)
        )
      );
      return true;
    } catch (error) {
      console.error("Error sending bulk SMS:", error);
      throw error;
    }
  }
}

// Kinyarwanda SMS Templates
export function formatDeliveryNotificationKinyarwanda(
  farmerName: string,
  quantity: number,
  date: string
) {
  return `Muraho ${farmerName}! Amata yawe ya ${quantity}L yashyizwemo muri sisitemu ku wa ${date}. Murakoze!`;
}

export function formatPaymentNotificationKinyarwanda(
  farmerName: string,
  amount: number,
  period: string
) {
  return `Muraho ${farmerName}! Amafaranga yawe ya ${amount.toLocaleString()} RWF ya ${period} yishyuwe. Murakoze!`;
}

export function formatBulkPaymentNotificationKinyarwanda(
  farmerName: string,
  amount: number,
  period: string
) {
  return `Murakoze ${farmerName}! Amafaranga yawe ${amount.toLocaleString()} RWF ya ${period} yishyuwe. Murakoze!`;
}

// English fallback templates
export function formatDeliveryNotification(
  farmerName: string,
  quantity: number,
  date: string
) {
  return `Hello ${farmerName}, your milk delivery of ${quantity}L has been recorded on ${date}. Thank you for your contribution!`;
}

export function formatPaymentNotification(
  farmerName: string,
  amount: number,
  period: string
) {
  return `Hello ${farmerName}, your payment of ${amount.toLocaleString()} RWF for ${period} has been processed. Thank you for your partnership!`;
}