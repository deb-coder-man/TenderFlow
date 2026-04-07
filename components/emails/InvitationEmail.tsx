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

interface InvitationEmailProps {
  tenderName: string
  deadline: string | null
  estimatedValue: string | null
  requirements: string
  vendorName: string
  bidUrl: string
  organizationName: string
  unsubscribeUrl: string
  fromAddress: string
}

export default function InvitationEmail({
  tenderName,
  deadline,
  estimatedValue,
  requirements,
  vendorName,
  bidUrl,
  organizationName,
  unsubscribeUrl,
  fromAddress,
}: InvitationEmailProps) {
  const previewText = `${organizationName} invites you to bid on: ${tenderName}`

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
            <Heading style={h1}>Tender Invitation</Heading>

            <Text style={greeting}>Dear {vendorName},</Text>

            <Text style={paragraph}>
              {organizationName} invites you to submit a bid for the following procurement tender.
              Please review the details below and click the button to submit your proposal.
            </Text>

            {/* Tender details */}
            <Section style={detailsBox}>
              <Text style={detailLabel}>Tender</Text>
              <Text style={detailValue}>{tenderName}</Text>

              {deadline && (
                <>
                  <Text style={detailLabel}>Submission deadline</Text>
                  <Text style={detailValue}>{deadline}</Text>
                </>
              )}

              {estimatedValue && (
                <>
                  <Text style={detailLabel}>Estimated value</Text>
                  <Text style={detailValue}>{estimatedValue}</Text>
                </>
              )}

              {requirements && (
                <>
                  <Text style={detailLabel}>Key requirements</Text>
                  <Text style={detailValue}>{requirements}</Text>
                </>
              )}
            </Section>

            {/* CTA */}
            <Section style={ctaSection}>
              <Button style={ctaButton} href={bidUrl}>
                Submit Your Bid
              </Button>
            </Section>

            <Text style={smallNote}>
              This link is unique to your organisation. Please do not share it with others.
            </Text>

            <Hr style={hr} />

            <Text style={paragraph}>
              If you have questions about this tender, please reply to this email or contact{' '}
              {organizationName} directly.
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
              You received this email because {organizationName} invited you to bid on a tender
              through TenderFlow.{' '}
              <Link href={unsubscribeUrl} style={footerLink}>
                Unsubscribe
              </Link>
            </Text>
            <Text style={footerText}>
              Sent via{' '}
              <Link href="https://tenderflow.app" style={footerLink}>
                TenderFlow
              </Link>
              {' '}from {fromAddress}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// ---------------------------------------------------------------------------
// Inline styles — react-email renders email HTML, not web HTML.
// Tailwind classes are not supported in email clients.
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

const h1: React.CSSProperties = {
  color: '#0f172a',
  fontSize: '22px',
  fontWeight: '700',
  margin: '0 0 20px',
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

const detailsBox: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '20px 24px',
  margin: '24px 0',
}

const detailLabel: React.CSSProperties = {
  color: '#94a3b8',
  fontSize: '11px',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  margin: '12px 0 2px',
}

const detailValue: React.CSSProperties = {
  color: '#0f172a',
  fontSize: '14px',
  fontWeight: '500',
  margin: '0 0 8px',
  lineHeight: '1.5',
}

const ctaSection: React.CSSProperties = {
  textAlign: 'center',
  margin: '32px 0 20px',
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
