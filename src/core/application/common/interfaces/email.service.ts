// Define recipient type
export type RecipientType = 'to' | 'cc' | 'bcc';

// Define recipient interface
export interface Recipient {
  email: string;
  name?: string;
  type?: RecipientType;
}

// Define template content value type (can be string or nested object)
export type TemplateContentValue = string | Record<string, any> | Array<any>;

// Define template content item interface
export interface TemplateContentItem {
  name: string;
  content: TemplateContentValue;
}

// Define template email parameters interface
export interface TemplateEmailParams {
  recipients: Recipient[];
  subject: string;
  templateName: string;
  templateContent?: TemplateContentItem[];
  //fromEmail?: string;
  //fromName?: string;
  //replyTo?: string;
  //trackOpens?: boolean;
  //trackClicks?: boolean;
  attachments?: EmailAttachment[];
  //tags?: string[];
  //metadata?: Record<string, string>;
}

// Define email attachment interface
export interface EmailAttachment {
  type: string;
  name: string;
  content: string;
}

export abstract class EmailService {
  abstract sendTemplateEmail({
    recipients,
    subject,
    templateName,
    templateContent,
    //fromEmail,
    //fromName,
    //replyTo,
    //trackOpens,
    //trackClicks,
    attachments,
    //tags,
    //metadata
  }: TemplateEmailParams): Promise<void>;
}
