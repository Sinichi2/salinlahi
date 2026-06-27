import {
  LegalPolicyLayout,
  PolicyList,
  PolicyOrderedList,
  PolicySection,
  PolicySubheading,
} from '../../components/legal/legal-ui'

type PrivacyPolicyProps = {
  onAccept?: () => void
}

export default function PrivacyPolicy({ onAccept }: PrivacyPolicyProps) {
  return (
    <LegalPolicyLayout
      title="PRIVACY POLICY"
      lastUpdated="05/11/2026"
      onAccept={onAccept}
    >
      <PolicySection title="1. Introduction">
        <p>
          Salinlahi (&apos;we&apos;, &apos;us&apos;, or &apos;our&apos;) is a mobile-first smart waste
          management platform operated in the Philippines. This Privacy Policy explains how we
          collect, use, disclose, and safeguard your personal information when you use the Salinlahi
          application and related services.
        </p>
        <p>
          By registering an account and using the Salinlahi platform, you acknowledge that you have
          read, understood, and agree to the practices described in this Privacy Policy. If you do not
          agree, please discontinue use of the application.
        </p>
        <p>
          This Privacy Policy is issued in compliance with the Republic Act No. 10173, or the Data
          Privacy Act of 2012 of the Philippines, and its Implementing Rules and Regulations.
        </p>
      </PolicySection>

      <PolicySection title="2. Information We Collect">
        <PolicySubheading>2.1 Information You Provide Directly</PolicySubheading>
        <p>During registration and use of the platform, we collect the following personal information:</p>
        <PolicyList
          items={[
            'Full name (first and last name)',
            'Phone number',
            'Gender',
            'Date of birth',
            'Home address and barangay affiliation',
            'Profile preferences and notification settings',
            'Images uploaded for waste classification queries via the in-app chatbot',
          ]}
        />

        <PolicySubheading>2.2 Information Collected Automatically</PolicySubheading>
        <p>When you use Salinlahi, we automatically collect certain technical and behavioral data:</p>
        <PolicyList
          items={[
            'Device GPS location data (used to surface nearby smart bins)',
            'QR code scan logs and deposit event timestamps',
            'Points transaction history and quest completion records',
            'Device type, operating system, and application version',
            'App usage patterns and session activity logs',
          ]}
        />

        <PolicySubheading>2.3 Information From Third Parties</PolicySubheading>
        <p>
          We may receive information from barangay-level local government units (LGUs) and smart bin
          network operators to verify bin locations and registration status. No financial account data
          is collected directly by Salinlahi.
        </p>
      </PolicySection>

      <PolicySection title="3. How We Use Your Information">
        <p>We use the information we collect for the following purposes:</p>
        <PolicyOrderedList
          items={[
            'Account creation, authentication, and identity verification',
            'Personalizing your dashboard experience, including displaying your name and nearest bin',
            'Recording and crediting verified waste deposit events to your account',
            'Calculating and displaying your points balance and peso equivalent',
            'Managing daily and weekly quest assignments and completions',
            'Generating your personal analytics and waste disposal history',
            'Powering the barangay-level community leaderboard',
            'Providing waste classification guidance through the in-app chatbot',
            'Sending app-related notifications (if enabled in your settings)',
            'Ensuring compliance with Republic Act No. 9003 and Republic Act No. 11898',
            'Improving platform features, detecting bugs, and preventing fraud',
          ]}
        />
      </PolicySection>

      <PolicySection title="4. How We Share Your Information">
        <p>
          We do not sell, rent, or trade your personal information to third parties for marketing
          purposes. We may share your information only in the following limited circumstances:
        </p>

        <PolicySubheading>4.1 With Barangay Administrators</PolicySubheading>
        <p>
          Aggregated, anonymized waste disposal statistics may be shared with affiliated barangay LGUs
          for community-level reporting and environmental compliance. Individual identifiable data is
          not shared without your explicit consent.
        </p>

        <PolicySubheading>4.2 With Service Providers</PolicySubheading>
        <p>
          We engage trusted third-party service providers to operate our infrastructure (e.g., cloud
          hosting, analytics). These providers are bound by data processing agreements and are
          prohibited from using your data for any purpose beyond providing services to Salinlahi.
        </p>

        <PolicySubheading>4.3 Legal Obligations</PolicySubheading>
        <p>
          We may disclose your information where required by law, court order, or regulatory
          authority, including requests from Philippine government agencies exercising lawful
          jurisdiction.
        </p>
      </PolicySection>

      <PolicySection title="5. Data Retention">
        <p>
          We retain your personal data for as long as your account is active or as necessary to
          provide you with services. If you delete your account, we will erase or anonymize your
          personal data within thirty (30) days, except where retention is required by law or
          legitimate business necessity (e.g., transaction logs for dispute resolution).
        </p>
      </PolicySection>

      <PolicySection title="6. Your Rights Under the Data Privacy Act">
        <p>As a data subject under Republic Act No. 10173, you have the following rights:</p>
        <PolicyList
          items={[
            'Right to be Informed — to know what personal data we collect and how it is processed',
            'Right to Access — to request a copy of your personal data held by Salinlahi',
            'Right to Rectification — to correct inaccurate or incomplete personal data',
            'Right to Erasure — to request deletion of your data, subject to lawful grounds',
            'Right to Object — to object to processing based on legitimate interests',
            'Right to Data Portability — to receive your data in a structured, commonly used format',
            'Right to Lodge a Complaint — to file a complaint with the National Privacy Commission (NPC)',
          ]}
        />
        <p>
          To exercise any of these rights, please contact our Data Protection Officer at the address
          listed in Section 9.
        </p>
      </PolicySection>

      <PolicySection title="7. Security Measures">
        <p>
          We implement appropriate technical and organizational measures to protect your personal data
          against unauthorized access, loss, destruction, or alteration. These measures include
          encrypted data transmission (TLS), access controls, and regular security audits. However, no
          method of transmission over the internet is completely secure, and we cannot guarantee
          absolute security.
        </p>
      </PolicySection>

      <PolicySection title="8. Children's Privacy">
        <p>
          Salinlahi is not directed to children under the age of thirteen (13). We do not knowingly
          collect personal data from children. If we become aware that a child under 13 has provided
          us with personal information, we will take steps to delete such information. Users between
          ages 13 and 17 must have parental or guardian consent before registering.
        </p>
      </PolicySection>

      <PolicySection title="9. Contact Us">
        <p>
          For privacy-related inquiries, requests, or complaints, please contact our Data Protection
          Officer:
        </p>
        <PolicyList
          items={[
            'Email: privacy@salinlahi.ph',
            'Address: Salinlahi Data Protection Office, Philippines',
            'National Privacy Commission: www.privacy.gov.ph',
          ]}
        />
      </PolicySection>
    </LegalPolicyLayout>
  )
}
