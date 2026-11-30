import { Resend } from "resend";

const DEFAULT_FROM = "Snobbin <noreply@ohapps.com>";

let resendClient: Resend | null = null;

const getResendClient = (): Resend => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set");
  }
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
};

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: SendEmailInput): Promise<void> => {
  const { error } = await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
    to,
    subject,
    text,
    html,
  });

  // The Resend SDK returns errors instead of throwing them.
  if (error) {
    throw new Error(
      `Resend failed to send email: ${error.name}: ${error.message}`,
    );
  }
};
