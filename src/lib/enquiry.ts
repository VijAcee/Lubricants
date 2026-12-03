import { BUSINESS_INFO } from "./business-data";

export interface PublicEnquiryPayload {
  name: string;
  company?: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
}

export interface EnquiryDispatchResult {
  deliveredOnline: boolean;
  mailtoHref: string;
  whatsappHref: string;
}

/**
 * Builds pre-filled Email and WhatsApp action links and dispatches static
 * client-side enquiry submission to kaushallube@yahoo.co.in without a backend server.
 */
export async function submitPublicEnquiry(
  payload: PublicEnquiryPayload,
): Promise<EnquiryDispatchResult> {
  const fullBody = [
    `Name: ${payload.name}`,
    payload.company ? `Company / Workshop: ${payload.company}` : null,
    `Phone: ${payload.phone}`,
    payload.email ? `Email: ${payload.email}` : null,
    `Subject: ${payload.subject}`,
    "",
    payload.message,
  ]
    .filter(Boolean)
    .join("\n");

  const mailtoHref = `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(
    payload.subject,
  )}&body=${encodeURIComponent(fullBody)}`;

  const cleanWaDigits = BUSINESS_INFO.phones[0].replace(/[^0-9]/g, "");
  const whatsappHref = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    `Hello Kaushal Associates,\n${fullBody}`,
  )}`;

  let deliveredOnline = false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://formsubmit.co/ajax/${BUSINESS_INFO.email}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `[Kaushal Associates Website] ${payload.subject}`,
        name: payload.name,
        company: payload.company || "-",
        phone: payload.phone,
        email: payload.email || "Not provided",
        message: payload.message,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      deliveredOnline = true;
    }
  } catch {
    // Graceful static-site fallback when offline or email activation is pending
  }

  return { deliveredOnline, mailtoHref, whatsappHref };
}
