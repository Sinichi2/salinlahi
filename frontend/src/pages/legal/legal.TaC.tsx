import {
  LegalPolicyLayout,
  PolicyList,
  PolicySection,
  PolicySubheading,
} from '../../components/legal/legal-ui'

type TermsAndConditionsProps = {
  onAccept?: () => void
  animateOnAccept?: boolean
}

export default function TermsAndConditions({ onAccept, animateOnAccept }: TermsAndConditionsProps) {
  return (
    <LegalPolicyLayout
      title="TERMS AND CONDITIONS"
      lastUpdated="05/11/2026"
      onAccept={onAccept}
      acceptLabel="Agree"
      animateOnAccept={animateOnAccept}
    >
      <PolicySection title="1. Agreement to Terms">
        <p>
          These Terms and Conditions (&apos;Terms&apos;) constitute a legally binding agreement
          between you (&apos;User&apos;) and Salinlahi (&apos;Company&apos;, &apos;we&apos;,
          &apos;us&apos;, or &apos;our&apos;) governing your access to and use of the Salinlahi
          mobile application and all associated services.
        </p>
        <p>
          By tapping &apos;Agree&apos; during registration or by continuing to use the application,
          you confirm that you have read, understood, and agree to be bound by these Terms and all
          referenced policies, including our Privacy Policy and Acceptable Use Policy.
        </p>
        <p>
          If you do not agree to these Terms, you must immediately discontinue use of the Salinlahi
          platform and delete the application from your device.
        </p>
      </PolicySection>

      <PolicySection title="2. Eligibility">
        <p>To register and use Salinlahi, you must:</p>
        <PolicyList
          items={[
            'Be at least thirteen (13) years of age; users aged 13 to 17 must have parental or guardian consent',
            'Be a resident of or have access to barangays served by the Salinlahi smart bin network',
            'Provide accurate, complete, and current registration information',
            'Maintain the security of your account credentials and immediately notify us of any unauthorized use',
          ]}
        />
        <p>
          We reserve the right to refuse service or terminate accounts at our discretion if
          eligibility requirements are not met.
        </p>
      </PolicySection>

      <PolicySection title="3. Account Registration and Responsibilities">
        <p>
          You are responsible for all activity that occurs under your account. To protect the
          integrity of the platform:
        </p>
        <PolicyList
          items={[
            'You must not share your account login credentials with any other person',
            'You must not register more than one (1) account per individual',
            'You must promptly update your account information if it becomes inaccurate',
            'You must notify Salinlahi immediately at support@salinlahi.ph if you suspect unauthorized access to your account',
          ]}
        />
        <p>
          Salinlahi is not liable for any loss or damage arising from your failure to comply with
          these account security obligations.
        </p>
      </PolicySection>

      <PolicySection title="4. The Points and Rewards Economy">
        <PolicySubheading>4.1 Earning Points</PolicySubheading>
        <p>
          Points are awarded for verified waste deposit events (QR code scans) and for completing
          daily and weekly quests. The points value for each activity is published within the
          application and may be updated at any time.
        </p>

        <PolicySubheading>4.2 Points-to-Peso Conversion</PolicySubheading>
        <p>
          The platform displays a real-time peso equivalent of your accumulated points balance. This
          conversion rate is indicative and subject to change. Points do not constitute legal tender,
          currency, or a financial instrument. The actual redemption value of points, if any
          redemption mechanism is made available, will be governed by the redemption terms in effect
          at the time of redemption.
        </p>

        <PolicySubheading>4.3 Points Forfeiture</PolicySubheading>
        <p>Salinlahi reserves the right to cancel, expire, or forfeit points in the following circumstances:</p>
        <PolicyList
          items={[
            'Account termination due to violations of these Terms or the Acceptable Use Policy',
            'Detection of fraudulent deposit activity or manipulation of the points system',
            'Extended account inactivity exceeding twelve (12) consecutive months',
            'Discontinuation of the Salinlahi service, with reasonable prior notice',
          ]}
        />

        <PolicySubheading>4.4 No Cash Value Guarantee</PolicySubheading>
        <p>
          Points accumulated on the platform carry no guaranteed cash value and are not redeemable for
          cash except through any redemption program that Salinlahi may explicitly establish and
          announce. Salinlahi makes no warranty regarding the continued availability or value of any
          reward mechanism.
        </p>
      </PolicySection>

      <PolicySection title="5. Smart Bin Network and QR Verification">
        <p>
          The Salinlahi platform operates in conjunction with a network of IoT-enabled smart bins
          deployed by partner barangays and waste management operators. The availability, location,
          and operational status of smart bins are subject to change without notice. Salinlahi does
          not guarantee the availability of any specific smart bin at any given time.
        </p>
        <p>
          QR code scanning constitutes the official record of a waste deposit transaction. Users
          acknowledge that upload QR fallback submissions are processed subject to verification and
          may be flagged for review if anomalies are detected.
        </p>
      </PolicySection>

      <PolicySection title="6. Community Leaderboard and Barangay Affiliation">
        <p>
          Users may affiliate with their local barangay to participate in the community leaderboard
          and receive barangay bonus point multipliers. By affiliating with a barangay, you consent
          to your username and accumulated points being displayed on the public community leaderboard
          visible to other registered users.
        </p>
        <p>
          Salinlahi does not verify formal residency in the affiliated barangay. Deliberate
          misrepresentation of barangay affiliation to gain leaderboard advantage is a violation of
          the Acceptable Use Policy and may result in account action.
        </p>
      </PolicySection>

      <PolicySection title="7. In-App Chatbot and Waste Classification">
        <p>
          The Get Help chatbot provides informational guidance on waste classification and platform
          usage. Chatbot responses are generated using artificial intelligence and may not be
          perfectly accurate in all cases. The information provided is not a substitute for official
          guidance from your local government unit&apos;s waste management office.
        </p>
        <p>
          Image uploads submitted for waste classification are processed solely for this purpose and
          are handled in accordance with our Privacy Policy. Do not upload images containing
          identifiable personal information, faces, or sensitive content.
        </p>
      </PolicySection>

      <PolicySection title="8. Intellectual Property">
        <p>
          All content within the Salinlahi application, including but not limited to the application
          name, logo, interface design, graphics, text, quest content, and chatbot functionality, is
          the exclusive intellectual property of Salinlahi and is protected under applicable Philippine
          intellectual property laws.
        </p>
        <p>
          Users are granted a limited, non-exclusive, non-transferable, revocable license to use the
          application solely for its intended personal, non-commercial waste management purpose. You
          may not copy, reproduce, distribute, modify, or create derivative works from any part of
          the platform without prior written consent from Salinlahi.
        </p>
      </PolicySection>

      <PolicySection title="9. Disclaimers and Limitation of Liability">
        <PolicySubheading>9.1 Service Availability</PolicySubheading>
        <p>
          Salinlahi is provided on an &apos;as-is&apos; and &apos;as-available&apos; basis. We do not
          warrant that the application will be uninterrupted, error-free, or free from viruses or
          other harmful components. We reserve the right to modify, suspend, or discontinue any
          feature of the platform at any time without prior notice.
        </p>

        <PolicySubheading>9.2 Environmental Impact Claims</PolicySubheading>
        <p>
          While Salinlahi tracks waste deposits and presents environmental analytics to users, we make
          no representations or warranties as to the precise environmental impact of individual or
          collective user activity. Analytics are presented for motivational and informational
          purposes only.
        </p>

        <PolicySubheading>9.3 Limitation of Liability</PolicySubheading>
        <p>
          To the maximum extent permitted by applicable Philippine law, Salinlahi, its officers,
          directors, and employees shall not be liable for any indirect, incidental, special,
          consequential, or punitive damages arising from your use of, or inability to use, the
          platform, including but not limited to loss of points, data, or revenue.
        </p>
        <p>
          Salinlahi&apos;s total aggregate liability to any user for any claim arising out of or
          relating to these Terms shall not exceed the peso equivalent of points legitimately
          credited to the user&apos;s account in the thirty (30) days preceding the claim.
        </p>
      </PolicySection>

      <PolicySection title="10. Indemnification">
        <p>
          You agree to indemnify, defend, and hold harmless Salinlahi and its affiliates, officers,
          employees, and agents from and against any claims, liabilities, damages, losses, and
          expenses (including reasonable legal fees) arising from your use of the platform, your
          violation of these Terms, or your violation of any applicable law or third-party right.
        </p>
      </PolicySection>

      <PolicySection title="11. Compliance with Philippine Environmental Laws">
        <p>Salinlahi is designed to support compliance with:</p>
        <PolicyList
          items={[
            'Republic Act No. 9003 — Ecological Solid Waste Management Act of 2000, which mandates proper waste segregation and disposal',
            'Republic Act No. 11898 — Extended Producer Responsibility Act of 2022, which establishes accountability in the waste stream',
          ]}
        />
        <p>
          Nothing in these Terms limits or waives any obligation you may have under applicable
          Philippine environmental legislation. Salinlahi is a tool to support, not replace,
          compliance with your lawful waste management duties.
        </p>
      </PolicySection>

      <PolicySection title="12. Modifications to Terms">
        <p>
          Salinlahi reserves the right to amend these Terms at any time. We will provide notice of
          material changes through in-app announcements at least fourteen (14) days before the
          changes take effect. Your continued use of the platform after the effective date of revised
          Terms constitutes your acceptance of those changes.
        </p>
      </PolicySection>

      <PolicySection title="13. Termination">
        <p>
          Salinlahi may suspend or terminate your account at any time, with or without cause, and with
          or without notice, for conduct that we believe violates these Terms, our Acceptable Use
          Policy, or is harmful to other users, third parties, or our business interests.
        </p>
        <p>
          You may terminate your account at any time by contacting us at support@salinlahi.ph or
          using the account deletion feature within the application. Termination does not relieve you
          of obligations accrued prior to termination.
        </p>
      </PolicySection>

      <PolicySection title="14. Governing Law and Dispute Resolution">
        <p>
          These Terms shall be governed by and construed in accordance with the laws of the Republic
          of the Philippines. Any dispute arising out of or relating to these Terms or the use of the
          Salinlahi platform shall first be subject to good-faith negotiation between the parties.
        </p>
        <p>
          If negotiation fails, disputes shall be submitted to the appropriate courts of the
          Philippines with jurisdiction over the matter. Nothing herein waives any statutory rights
          you may have as a consumer under Philippine law, including rights under Republic Act No.
          7394 (Consumer Act of the Philippines).
        </p>
      </PolicySection>

      <PolicySection title="15. Contact Information">
        <p>For questions, concerns, or notices regarding these Terms, please contact us:</p>
        <PolicyList
          items={[
            'General Support: support@salinlahi.ph',
            'Privacy & Data Concerns: privacy@salinlahi.ph',
            'Policy Violations: conduct@salinlahi.ph',
            'Platform: www.salinlahi.ph',
          ]}
        />
      </PolicySection>
    </LegalPolicyLayout>
  )
}
