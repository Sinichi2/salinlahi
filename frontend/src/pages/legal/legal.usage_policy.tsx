import { LegalPolicyLayout, PolicyList, PolicySection } from '../../components/legal/legal-ui'

type UsagePolicyProps = {
  onAccept?: () => void
}

export default function UsagePolicy({ onAccept }: UsagePolicyProps) {
  return (
    <LegalPolicyLayout
      title="USAGE POLICY"
      lastUpdated="05/11/2026"
      onAccept={onAccept}
    >
      <PolicySection title="1. Purpose">
        <p>
          This Acceptable Use Policy (&apos;AUP&apos;) defines the standards of conduct expected of
          all users of the Salinlahi mobile application. By creating an account and using the
          platform, you agree to comply with these rules. Violations may result in suspension or
          permanent termination of your account.
        </p>
        <p>
          Salinlahi is designed to promote responsible solid waste management in Filipino
          communities. All use of the platform must align with this civic purpose.
        </p>
      </PolicySection>

      <PolicySection title="2. Permitted Uses">
        <p>You are authorized to use Salinlahi exclusively for the following lawful purposes:</p>
        <PolicyList
          items={[
            'Registering and maintaining a personal user account with accurate information',
            'Locating registered smart bins through the Bin Map and Dashboard features',
            'Scanning or uploading QR codes to log verified waste deposit events',
            'Earning and tracking points through legitimate waste disposal activity and quest completion',
            'Participating in the community leaderboard under your registered barangay',
            'Using the in-app chatbot for genuine waste classification and platform support queries',
            'Reviewing your personal analytics and achievement records',
            'Accessing Policies and FAQ content for educational purposes',
          ]}
        />
      </PolicySection>

      <PolicySection title="3. Prohibited Uses">
        <p>The following actions are strictly prohibited on the Salinlahi platform:</p>

        <h3 className="font-bold mt-4 mb-2">3.1 Fraudulent Activity</h3>
        <PolicyList
          items={[
            'Scanning QR codes without performing an actual waste deposit',
            'Photographing or copying QR codes from bin images to generate false deposit logs',
            'Creating multiple accounts to accumulate duplicate points or rewards',
            'Sharing, selling, or transferring your account credentials to other individuals',
            'Exploiting software bugs, glitches, or unintended system behaviors to gain unauthorized points',
          ]}
        />

        <h3 className="font-bold mt-4 mb-2">3.2 System Interference</h3>
        <PolicyList
          items={[
            'Attempting to reverse-engineer, decompile, or disassemble any part of the application',
            'Submitting automated scripts, bots, or macros to interact with the platform',
            "Attempting to gain unauthorized access to backend systems, databases, or other users' accounts",
            'Introducing malware, viruses, or malicious code into the application infrastructure',
            'Conducting any form of denial-of-service or load-testing attack on the platform',
          ]}
        />

        <h3 className="font-bold mt-4 mb-2">3.3 Harmful or Illegal Content</h3>
        <PolicyList
          items={[
            'Uploading images, messages, or content that is obscene, defamatory, or harassing',
            'Using the chatbot or any feature to distribute spam, phishing content, or unsolicited promotions',
            'Submitting false waste classification requests designed to generate misinformation',
            'Using the platform in any manner that violates Philippine law, including but not limited to RA 10175 (Cybercrime Prevention Act of 2012)',
          ]}
        />

        <h3 className="font-bold mt-4 mb-2">3.4 Misrepresentation</h3>
        <PolicyList
          items={[
            'Providing false registration information including name, address, or barangay affiliation',
            'Impersonating another user, barangay official, Salinlahi staff, or any other individual or organization',
          ]}
        />
      </PolicySection>

      <PolicySection title="4. Smart Bin and QR Code Standards">
        <p>Users must interact with registered Salinlahi smart bins responsibly:</p>
        <PolicyList
          items={[
            'Only deposit waste at bins designated for the correct waste category (biodegradable, recyclable, or residual)',
            'Do not damage, vandalize, remove, or tamper with smart bin hardware or QR code labels',
            'Report damaged or missing QR codes to Salinlahi support via the Get Help feature',
            "Do not obstruct, block, or interfere with other users' access to smart bins",
          ]}
        />
      </PolicySection>

      <PolicySection title="5. Chatbot Usage Standards">
        <p>
          The in-app chatbot is provided for legitimate platform support and waste classification
          assistance. Users must not:
        </p>
        <PolicyList
          items={[
            "Attempt to manipulate or 'jailbreak' the chatbot into producing off-topic, harmful, or misleading output",
            'Submit images of people, private property, or sensitive content under the guise of waste classification',
            'Use the chatbot to harass, threaten, or intimidate other users or platform staff',
          ]}
        />
      </PolicySection>

      <PolicySection title="6. Consequences of Violations">
        <p>
          Salinlahi reserves the right to take the following actions in response to AUP violations,
          proportionate to the severity and frequency of the breach:
        </p>
        <PolicyList
          items={[
            'Warning notification sent to the registered account',
            'Temporary suspension of account access (7 to 30 days)',
            'Forfeiture of fraudulently earned points and achievement records',
            'Permanent account termination without refund of any redeemed rewards',
            'Reporting of criminal conduct to appropriate Philippine law enforcement authorities',
          ]}
        />
        <p>
          We reserve the right to investigate suspected violations without prior notice and to
          cooperate with law enforcement as required.
        </p>
      </PolicySection>

      <PolicySection title="7. Reporting Violations">
        <p>
          If you observe or suspect a violation of this AUP, please report it to us via the Get Help
          feature in the app or by emailing conduct@salinlahi.ph. All reports are reviewed
          confidentially.
        </p>
      </PolicySection>

      <PolicySection title="8. Updates to this Policy">
        <p>
          Salinlahi may update this AUP periodically to address new features or emerging risks.
          Continued use of the platform after changes are posted constitutes acceptance of the
          revised policy. We will notify users of material changes through in-app announcements.
        </p>
      </PolicySection>
    </LegalPolicyLayout>
  )
}
