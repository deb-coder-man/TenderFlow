import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'

interface ReminderEmailProps {
  tenderName: string
  deadline: string
  vendorName: string
  bidUrl: string
  organizationName: string
  unsubscribeUrl: string
}

export default function ReminderEmail({
  tenderName,
  deadline,
  vendorName,
  bidUrl,
  organizationName,
  unsubscribeUrl,
}: ReminderEmailProps) {
  const previewText = `Reminder: deadline approaching for "${tenderName}"`

  return (
    <Html lang="en">
      <Head />
      <Preview>{previewText}</Preview>

      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>{organizationName}</Text>
          </Section>

          {/* Body */}
          <Section style={content}>
            {/* Urgency badge */}
            <Section style={urgencyBadge}>
              <Text style={urgencyText}>Deadline Reminder</Text>
            </Section>

            <Heading style={h1}>{tenderName}</Heading>

            <Text style={greeting}>Dear {vendorName},</Text>

            <Text style={paragraph}>
              This is a reminder that the submission deadline for the tender above is approaching.
              If you have not yet submitted your bid, please do so before the closing date.
            </Text>

            {/* Deadline callout */}
            <Section style={deadlineBox}>
              <Text style={deadlineLabel}>Submission closes</Text>
              <Text style={deadlineValue}>{deadline}</Text>
            </Section>

            {/* CTA */}
            <Section style={ctaSection}>
              <Button style={ctaButton} href={bidUrl}>
                Submit Your Bid
              </Button>
            </Section>

            <Text style={smallNote}>
              If you have already submitted your bid, you can disregard this message.
            </Text>

            <Hr style={hr} />

            <Text style={paragraph}>
              Questions? Reply to this email to reach the {organizationName} procurement team.
            </Text>

            <Text style={paragraph}>
              Kind regards,
              <br />
              {organizationName} Procurement Team
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              {organizationName} · 123 Procurement Street, City, Country (placeholder)
            </Text>
            <Text style={footerText}>
              You received this reminder because you were invited to bid on a tender through
              TenderFlow.{' '}
              <Link href={unsubscribeUrl} style={footerLink}>
                Unsubscribe
              </Link>
            </Text>
            <Text style={footerText}>
              Sent via{' '}
              <Link href="https://tenderflow.app" style={footerLink}>
                TenderFlow
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// ---------------------------------------------------------------------------
// Inline styles
// ---------------------------------------------------------------------------

const main: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
}

const container: React.CSSProperties = {
  maxWidth: '600px',
  margin: '40px auto',
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  overflow: 'hidden',
}

const header: React.CSSProperties = {
  backgroundColor: '#0f172a',
  padding: '24px 40px',
}

const logo: React.CSSProperties = {
  color: '#14b8a6',
  fontSize: '18px',
  fontWeight: '700',
  margin: 0,
  letterSpacing: '-0.01em',
}

const content: React.CSSProperties = {
  padding: '40px',
}

const urgencyBadge: React.CSSProperties = {
  display: 'inline-block',
  marginBottom: '16px',
}

const urgencyText: React.CSSProperties = {
  backgroundColor: '#fef3c7',
  color: '#92400e',
  fontSize: '11px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  padding: '4px 10px',
  borderRadius: '20px',
  border: '1px solid #fde68a',
  display: 'inline-block',
  margin: 0,
}

const h1: React.CSSProperties = {
  color: '#0f172a',
  fontSize: '20px',
  fontWeight: '700',
  margin: '0 0 16px',
  letterSpacing: '-0.02em',
}

const greeting: React.CSSProperties = {
  color: '#334155',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 12px',
}

const paragraph: React.CSSProperties = {
  color: '#475569',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 16px',
}

const deadlineBox: React.CSSProperties = {
  backgroundColor: '#fff7ed',
  border: '1px solid #fed7aa',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '20px 0',
  textAlign: 'center',
}

const deadlineLabel: React.CSSProperties = {
  color: '#9a3412',
  fontSize: '11px',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  margin: '0 0 4px',
}

const deadlineValue: React.CSSProperties = {
  color: '#7c2d12',
  fontSize: '18px',
  fontWeight: '700',
  margin: 0,
}

const ctaSection: React.CSSProperties = {
  textAlign: 'center',
  margin: '28px 0 16px',
}

const ctaButton: React.CSSProperties = {
  backgroundColor: '#14b8a6',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: '600',
  textDecoration: 'none',
  padding: '14px 32px',
  borderRadius: '8px',
  display: 'inline-block',
}

const smallNote: React.CSSProperties = {
  color: '#94a3b8',
  fontSize: '12px',
  textAlign: 'center',
  margin: '0 0 24px',
}

const hr: React.CSSProperties = {
  borderColor: '#e2e8f0',
  margin: '24px 0',
}

const footer: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  borderTop: '1px solid #e2e8f0',
  padding: '24px 40px',
}

const footerText: React.CSSProperties = {
  color: '#94a3b8',
  fontSize: '12px',
  lineHeight: '1.6',
  margin: '0 0 6px',
}

const footerLink: React.CSSProperties = {
  color: '#64748b',
  textDecoration: 'underline',
}
