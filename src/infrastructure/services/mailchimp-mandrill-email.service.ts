import { EmailAttachment, EmailService, Recipient, RecipientType, TemplateContentItem, TemplateEmailParams } from '@Application/common/interfaces/email.service';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mailchimp from '@mailchimp/mailchimp_transactional';

// Define Mandrill message interface
export interface MandrillMessage {
  html: string;
  text: string;
  subject: string;
  from_email: string;
  from_name: string;
  to: MandrillRecipient[];
  attachments?: EmailAttachment[];
  headers: Record<string, string>;
  global_merge_vars?: TemplateContentItem[];
}

// Define Mandrill recipient interface
export interface MandrillRecipient {
  email: string;
  name: string;
  type: RecipientType;
}

@Injectable()
export class MailchimpMandrillEmailService
  implements EmailService {

  private client: any;

  constructor(
    private readonly configService: ConfigService,
  ) {    
    this.client = mailchimp(configService.get('mailchimp-mandrill.apiKey'));
  }

  private formatRecipients(recipients: Recipient[]): MandrillRecipient[] {
    return recipients.map(recipient => ({
      email: recipient.email,
      name: recipient.name || '',
      type: recipient.type || 'to'
    }));
  }

  async sendTemplateEmail({ recipients, subject, templateName, templateContent, attachments = [], }: TemplateEmailParams): Promise<void> {
    if (this.configService.get<boolean>('mailchimp-mandrill.active')) {
      try {
        // Format recipients for Mandrill
        const formattedRecipients: MandrillRecipient[] = this.formatRecipients(recipients);

        // Define the message
        const message: Omit<MandrillMessage, 'html' | 'text'> = {
          from_email: this.configService.get<string>('mailchimp-mandrill.fromEmail'),
          from_name: this.configService.get<string>('mailchimp-mandrill.fromName'),
          subject,
          to: formattedRecipients,
          headers: {
            'Reply-To': this.configService.get<string>('mailchimp-mandrill.fromEmail'),
          },
          global_merge_vars: templateContent
        };

        // Add optional parameters if provided
        if (attachments.length > 0) {
          message.attachments = attachments;
        }

        // Template-based email
        await this.client.messages.sendTemplate({
          template_name: templateName,
          template_content: templateContent,
          message
        });
      } catch (error) {
        Logger.log('Error sending mailchimp mandrill template email', error);
      }
    }
  }
}
